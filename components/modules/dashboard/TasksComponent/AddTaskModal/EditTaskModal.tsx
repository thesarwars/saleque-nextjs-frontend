"use client"

import React, { useEffect, useState } from "react"
import { FormProvider, useForm, FieldValues } from "react-hook-form"
import { toast } from "sonner"
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogTitle,
} from "@/components/ui/dialog"
import { AddTaskModalContent } from "./AddTaskModalContent"
import { updateTask } from "@/lib/task/api"
import { TaskConflict } from "@/lib/task/types"
import type { Task, TaskUpdatePayload } from "@/lib/task/types"
import { attachAttachments } from "@/lib/attachment/api"
import { useAttachmentUpload } from "@/hooks/useAttachmentUpload"
import {
    buildRrule,
    parseRrule,
    DEFAULT_RECURRENCE_SPAWN_ON,
    RecurrenceInputError,
    type RecurrencePreset,
} from "@/lib/task/recurrence"

interface EditTaskModalProps {
    task: Task;
    open: boolean;
    onOpenChange: (open: boolean) => void;
    /** Called after a successful save so the parent can refetch. */
    onSaved?: () => void;
}

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
// Matches the encoded "kind:uuid" value produced by useRelatedRecordOptions.
const REL_RE = /^(lead|account|deal):([0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12})$/i;

const buildDefaults = (task: Task) => {
    const sec = task.estimateSeconds ?? 0;
    // Seed relatedTo from the task's current parent so the dropdown shows the
    // existing linked record when the edit modal opens.
    const relatedTo =
        task.parentKind && task.parentId
            ? `${task.parentKind}:${task.parentId}`
            : "";
    // Round-trip: re-select the matching preset from the task's stored
    // recurring_rule (or "custom" with the raw text preserved).
    const { preset: repeatPreset, customRule: repeatCustomRule } = parseRrule(task.recurringRule);
    return {
        title: task.name,
        description: task.description ?? "",
        assignTo: task.assigneeUserId ?? "",
        dueDate: task.dueAt ?? "",
        estimateHours: sec >= 3600 ? String(Math.floor(sec / 3600)) : "",
        estimateMinutes: Math.floor((sec % 3600) / 60)
            ? String(Math.floor((sec % 3600) / 60))
            : "",
        priority: task.priority || "Medium",
        relatedTo,
        tags: [],
        repeatPreset,
        repeatCustomRule,
        repeatSpawnOn: task.recurrenceSpawnOn || DEFAULT_RECURRENCE_SPAWN_ON,
    };
};

export const EditTaskModal = ({ task, open, onOpenChange, onSaved }: EditTaskModalProps) => {
    const [submitting, setSubmitting] = useState(false)
    const attachmentUploader = useAttachmentUpload()

    const methods = useForm({ defaultValues: buildDefaults(task) })

    // Re-seed the form whenever the modal opens or the task identity changes,
    // so it always reflects the latest server values.
    useEffect(() => {
        if (open) {
            methods.reset(buildDefaults(task))
            attachmentUploader.reset()
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [open, task.id, task.updatedAt])

    const onSubmit = async (data: FieldValues) => {
        const name = String(data.title ?? "").trim();
        if (!name) {
            toast.error("Task title is required.");
            return;
        }

        // Resolve the "Repeat" picker selection into an RRULE up front so a
        // bad custom rule is caught before we touch the network.
        const repeatPreset = (data.repeatPreset as RecurrencePreset) || "none";
        let newRecurringRule: string | null;
        try {
            newRecurringRule = buildRrule(repeatPreset, data.repeatCustomRule);
        } catch (err) {
            toast.error(err instanceof RecurrenceInputError ? err.message : "Invalid repeat rule.");
            return;
        }

        const updates: TaskUpdatePayload = {};
        if (name !== task.name) updates.name = name;

        const ruleChanged = newRecurringRule !== (task.recurringRule ?? null);
        if (ruleChanged) {
            updates.recurring_rule = newRecurringRule;
            // Re-adding/changing a rule on a series that previously had none
            // (or was paused via the detail-view off switch) must produce an
            // ACTIVE series — otherwise the picker silently no-ops. Only
            // touch recurrence_enabled when the rule itself is changing.
            const wasInactive = !task.recurringRule || task.recurrenceEnabled === false;
            if (repeatPreset !== "none" && wasInactive) {
                updates.recurrence_enabled = true;
            }
        }
        const newSpawnOn = data.repeatSpawnOn || DEFAULT_RECURRENCE_SPAWN_ON;
        if (repeatPreset !== "none" && newSpawnOn !== (task.recurrenceSpawnOn || DEFAULT_RECURRENCE_SPAWN_ON)) {
            updates.recurrence_spawn_on = newSpawnOn;
        }

        const description = String(data.description ?? "").trim();
        if (description !== (task.description ?? "")) updates.description = description;

        if (data.priority && data.priority !== task.priority) updates.priority = data.priority;

        const newDue = data.dueDate ? new Date(data.dueDate).toISOString() : null;
        const curDue = task.dueAt ? new Date(task.dueAt).toISOString() : null;
        if (newDue !== curDue) updates.due_at = newDue;

        const estimateSeconds =
            (Number(data.estimateHours) || 0) * 3600 + (Number(data.estimateMinutes) || 0) * 60;
        const newEstimate = estimateSeconds > 0 ? estimateSeconds : null;
        if (newEstimate !== (task.estimateSeconds ?? null)) updates.estimate_seconds = newEstimate;

        // assignTo: only persist a real changed UUID.
        if (
            typeof data.assignTo === "string" &&
            UUID_RE.test(data.assignTo) &&
            data.assignTo !== task.assigneeUserId
        ) {
            updates.assignee_user_id = data.assignTo;
        }

        // relatedTo: TaskUpdatePayload supports parent_kind / parent_id, so we
        // send them when the selected record differs from the current parent.
        if (typeof data.relatedTo === "string") {
            const currentEncoded =
                task.parentKind && task.parentId
                    ? `${task.parentKind}:${task.parentId}`
                    : "";
            if (data.relatedTo !== currentEncoded) {
                if (data.relatedTo === "") {
                    // User cleared the selection — unlink the parent.
                    updates.parent_kind = null;
                    updates.parent_id = null;
                } else {
                    const relMatch = REL_RE.exec(data.relatedTo);
                    if (relMatch) {
                        updates.parent_kind = relMatch[1].toLowerCase();
                        updates.parent_id = relMatch[2].toLowerCase();
                    }
                }
            }
        }

        if (Object.keys(updates).length === 0) {
            toast.info("No changes to save.");
            onOpenChange(false);
            return;
        }

        setSubmitting(true);
        try {
            await updateTask(task.id, updates, task.updatedAt);

            // Link any files uploaded while the user edited the form.
            const attachmentIds = attachmentUploader.attachmentIds;
            if (attachmentIds.length > 0) {
                await attachAttachments(attachmentIds, "task", task.id, "doc").catch(() => {
                    toast.error("Task saved, but some attachments could not be linked. Retry from the task detail.");
                });
                attachmentUploader.reset();
            }

            toast.success("Task updated.");
            onOpenChange(false);
            onSaved?.();
            window.dispatchEvent(new Event("data-refresh"));
        } catch (err) {
            if (err instanceof TaskConflict) {
                toast.error("This task changed elsewhere — refresh and try again.", { duration: 7000 });
            } else {
                toast.error(err instanceof Error ? err.message : "Failed to update task.");
            }
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent
                overlayClassName="bg-black/40 backdrop-blur-sm"
                className="w-[90vw] max-w-[1200px] p-0 overflow-hidden bg-white dark:bg-[#171716] border-neutral-200 dark:border-white/5"
                showCloseButton={false}
            >
                <DialogTitle className="sr-only">Edit Task</DialogTitle>
                <DialogDescription className="sr-only">Update the task&apos;s details.</DialogDescription>
                <FormProvider {...methods}>
                    <form onSubmit={methods.handleSubmit(onSubmit)}>
                        <AddTaskModalContent
                            onClose={() => onOpenChange(false)}
                            submitting={submitting}
                            heading="Edit Task"
                            subheading="Update the task's title, schedule, priority, and estimate."
                            submitLabel="Save Changes"
                            submittingLabel="Saving…"
                            showTags={false}
                            attachmentUploader={attachmentUploader}
                        />
                    </form>
                </FormProvider>
            </DialogContent>
        </Dialog>
    )
}
