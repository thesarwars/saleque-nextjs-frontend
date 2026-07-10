"use client"

import React, { useState } from "react"
import { FormProvider, useForm, FieldValues } from "react-hook-form"
import { toast } from "sonner"
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogTitle,
    DialogTrigger,
} from "@/components/ui/dialog"
import Plus from "@/public/assets/saleque-icons/Plus"
import DropdownSVGComponent from "@/public/assets/saleque-icons/Dropdown"
import { AddTaskModalContent } from "./AddTaskModalContent"
import { createTask } from "@/lib/task/api"
import type { TaskCreatePayload } from "@/lib/task/types"
import { listPipelines } from "@/lib/pipeline/api"
import { tagRecord } from "@/lib/tag/api"
import { attachAttachments } from "@/lib/attachment/api"
import { useAttachmentUpload } from "@/hooks/useAttachmentUpload"
import {
    buildRrule,
    DEFAULT_RECURRENCE_SPAWN_ON,
    RecurrenceInputError,
    type RecurrencePreset,
} from "@/lib/task/recurrence"
import type { TCustomField } from "./AddTaskData"

interface AddTaskModalProps {
    children?: React.ReactNode;
    defaultPriority?: string;
    /** When provided, the created task is pre-linked to this parent record. */
    parentKind?: string;
    parentId?: string;
    /** Fully-controlled open state (optional — omit to let the modal self-manage) */
    controlledOpen?: boolean;
    onControlledOpenChange?: (open: boolean) => void;
}

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
// Matches the encoded "kind:uuid" value produced by useRelatedRecordOptions.
const REL_RE = /^(lead|account|deal):([0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12})$/i;

export const AddTaskModal = ({ children, defaultPriority, parentKind, parentId, controlledOpen, onControlledOpenChange }: AddTaskModalProps) => {
    const [internalOpen, setInternalOpen] = useState(false)
    const open = controlledOpen !== undefined ? controlledOpen : internalOpen
    const setOpen = (val: boolean) => {
        if (controlledOpen !== undefined) {
            onControlledOpenChange?.(val)
        } else {
            setInternalOpen(val)
        }
    }
    const [submitting, setSubmitting] = useState(false)
    const attachmentUploader = useAttachmentUpload()
    const [dynamicFields, setDynamicFields] = useState<TCustomField[]>([])

    const methods = useForm({
        defaultValues: {
            title: "",
            description: "",
            assignTo: "",
            dueDate: "",
            estimateHours: "",
            estimateMinutes: "",
            priority: defaultPriority || "Medium",
            relatedTo: "",
            tags: [],
            repeatPreset: "none" as RecurrencePreset,
            repeatCustomRule: "",
            repeatSpawnOn: DEFAULT_RECURRENCE_SPAWN_ON,
        }
    })

    const handleClose = () => {
        setOpen(false)
        methods.reset()
        attachmentUploader.reset()
        setDynamicFields([])
    }

    const onSubmit = async (data: FieldValues) => {
        const name = String(data.title ?? "").trim();
        if (!name) {
            toast.error("Task title is required.");
            return;
        }

        // Resolve the "Repeat" picker selection into an RRULE up front so a
        // bad custom rule is caught before we touch the network.
        const repeatPreset = (data.repeatPreset as RecurrencePreset) || "none";
        let recurringRule: string | null;
        try {
            recurringRule = buildRrule(repeatPreset, data.repeatCustomRule);
        } catch (err) {
            toast.error(err instanceof RecurrenceInputError ? err.message : "Invalid repeat rule.");
            return;
        }

        setSubmitting(true);
        try {
            // Tasks require a pipeline + stage; default to the workspace's task
            // pipeline and its first stage ("To Do").
            const pipelines = await listPipelines("task");
            const pipeline = pipelines.find((p) => p.isDefault) ?? pipelines[0];
            const firstStage = pipeline?.statuses?.[0];
            if (!pipeline || !firstStage) {
                toast.error("No task pipeline is configured. Set one up in Settings → Pipelines.");
                return;
            }

            // Resolve parent_kind / parent_id: explicit prelink props take
            // priority; fall back to the form's relatedTo field otherwise.
            let resolvedParentKind: string | undefined;
            let resolvedParentId: string | undefined;
            if (parentKind && parentId) {
                resolvedParentKind = parentKind;
                resolvedParentId = parentId;
            } else if (typeof data.relatedTo === "string") {
                const relMatch = REL_RE.exec(data.relatedTo);
                if (relMatch) {
                    resolvedParentKind = relMatch[1].toLowerCase();
                    resolvedParentId = relMatch[2].toLowerCase();
                }
            }

            const payload: TaskCreatePayload = {
                pipeline_id: pipeline.id,
                stage_id: firstStage.id,
                name,
                priority: data.priority || "Medium",
                ...(resolvedParentKind && resolvedParentId
                    ? { parent_kind: resolvedParentKind, parent_id: resolvedParentId }
                    : {}),
            };
            const description = String(data.description ?? "").trim();
            if (description) payload.description = description;
            if (data.dueDate) payload.due_at = new Date(data.dueDate).toISOString();
            if (recurringRule) {
                payload.recurring_rule = recurringRule;
                payload.recurrence_spawn_on = data.repeatSpawnOn || DEFAULT_RECURRENCE_SPAWN_ON;
            }
            // Estimate entered as hours + minutes; stored as total seconds.
            const estimateSeconds =
                (Number(data.estimateHours) || 0) * 3600 + (Number(data.estimateMinutes) || 0) * 60;
            if (estimateSeconds > 0) payload.estimate_seconds = estimateSeconds;
            // assignTo/relatedTo come from demo option lists (non-UUID); only send
            // them when they are real ids.
            if (typeof data.assignTo === "string" && UUID_RE.test(data.assignTo)) {
                payload.assignee_user_id = data.assignTo;
            }

            // Collect dynamic custom-field values into a {custom_field_id: value}
            // map; required fields are enforced by the backend on create.
            const customFields: Record<string, unknown> = {};
            dynamicFields.forEach((field) => {
                if (!UUID_RE.test(field.id)) return;
                const val = data[`custom_${field.id}`];
                if (val === undefined || val === "" || val === null) return;
                customFields[field.id] = val;
            });
            if (Object.keys(customFields).length > 0) {
                payload.custom_fields = customFields;
            }

            const created = await createTask(payload);

            // Tags are linked after create (createTask doesn't accept them).
            // create-or-link by name; resilient so a tag failure won't undo the task.
            const tagNames: string[] = Array.isArray(data.tags) ? data.tags : [];
            if (tagNames.length > 0) {
                await Promise.allSettled(
                    tagNames.map((name) => tagRecord("task", created.id, { name }))
                );
            }

            // Link any files that were uploaded while the user filled in the form.
            const attachmentIds = attachmentUploader.attachmentIds;
            if (attachmentIds.length > 0) {
                await attachAttachments(attachmentIds, "task", created.id, "doc").catch(() => {
                    // Non-fatal — the files are uploaded; they can be attached from the detail view.
                    toast.error("Task created, but some attachments could not be linked. Retry from the task detail.");
                });
            }

            toast.success("Task created.");
            handleClose();
            // Refresh any mounted list/board views.
            window.dispatchEvent(new Event("data-refresh"));
        } catch (err) {
            toast.error(err instanceof Error ? err.message : "Failed to create task.");
        } finally {
            setSubmitting(false);
        }
    }

    return (
        <Dialog open={open} onOpenChange={(isOpen) => { if (isOpen) setOpen(true); else handleClose() }}>
            <DialogTrigger asChild>
                {children ? children : (
                    <div className="flex items-center bg-white dark:bg-[#1c1c1b] text-foreground dark:text-white rounded-lg border border-border dark:border-white/10 overflow-hidden shadow-sm shadow-black/5 dark:shadow-black/20 group transition-all cursor-pointer">
                        <button className="flex items-center gap-2 px-5 py-2.5 hover:bg-muted dark:hover:bg-white/5 transition-all font-semibold text-sm border-r border-border dark:border-white/10">
                            <Plus width={16} height={16} color="currentColor" />
                            Add Task
                        </button>
                        <div className="px-3 py-2.5 hover:bg-muted dark:hover:bg-white/5 transition-all">
                            <DropdownSVGComponent width={18} height={18} color="currentColor" className="opacity-60 group-hover:opacity-100 transition-opacity" />
                        </div>
                    </div>
                )}
            </DialogTrigger>
            <DialogContent
                overlayClassName="bg-black/40 backdrop-blur-sm"
                className="w-[90vw] max-w-[1200px] p-0 overflow-hidden bg-white dark:bg-[#171716] border-neutral-200 dark:border-white/5"
                showCloseButton={false}
            >
                <DialogTitle className="sr-only">Add New Task</DialogTitle>
                <DialogDescription className="sr-only">Fill in the form to create a new task.</DialogDescription>
                <FormProvider {...methods}>
                    <form onSubmit={methods.handleSubmit(onSubmit)}>
                        <AddTaskModalContent
                            onClose={handleClose}
                            submitting={submitting}
                            attachmentUploader={attachmentUploader}
                            hideRelatedTo={Boolean(parentKind && parentId)}
                            dynamicFields={dynamicFields}
                            setDynamicFields={setDynamicFields}
                        />
                    </form>
                </FormProvider>
            </DialogContent>
        </Dialog>
    )
}
