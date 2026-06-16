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
import { getUserProfile } from "@/lib/auth/userProfile"

interface AddTaskModalProps {
    children?: React.ReactNode;
    defaultPriority?: string;
}

export const AddTaskModal = ({ children, defaultPriority }: AddTaskModalProps) => {
    const [open, setOpen] = useState(false)
    const [submitting, setSubmitting] = useState(false)

    // Default assignee to the current user if available
    const currentUserProfile = getUserProfile()

    const methods = useForm({
        defaultValues: {
            title: "",
            description: "",
            assigneeUserId: currentUserProfile?.id ?? null as string | null,
            dueDate: "",
            estimateHours: "",
            estimateMinutes: "",
            priority: defaultPriority || "Medium",
            parentKind: null as string | null,
            parentId: null as string | null,
            tags: [] as string[],
        }
    })

    const handleClose = () => {
        setOpen(false)
        methods.reset({
            title: "",
            description: "",
            assigneeUserId: getUserProfile()?.id ?? null,
            dueDate: "",
            estimateHours: "",
            estimateMinutes: "",
            priority: defaultPriority || "Medium",
            parentKind: null,
            parentId: null,
            tags: [],
        })
    }

    const onSubmit = async (data: FieldValues) => {
        const name = String(data.title ?? "").trim();
        if (!name) {
            toast.error("Task title is required.");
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

            const payload: TaskCreatePayload = {
                pipeline_id: pipeline.id,
                stage_id: firstStage.id,
                name,
                priority: data.priority || "Medium",
            };
            const description = String(data.description ?? "").trim();
            if (description) payload.description = description;
            if (data.dueDate) payload.due_at = new Date(data.dueDate).toISOString();

            // Estimate entered as hours + minutes; stored as total seconds.
            const estimateSeconds =
                (Number(data.estimateHours) || 0) * 3600 + (Number(data.estimateMinutes) || 0) * 60;
            if (estimateSeconds > 0) payload.estimate_seconds = estimateSeconds;

            // assigneeUserId is always a real UUID from AssigneePicker (or null).
            if (data.assigneeUserId) {
                payload.assignee_user_id = data.assigneeUserId;
            }

            // parent_kind + parent_id from RecordPicker — always paired or neither.
            if (data.parentKind && data.parentId) {
                payload.parent_kind = data.parentKind;
                payload.parent_id = data.parentId;
            }

            const created = await createTask(payload);

            // Tags are linked after create (createTask doesn't accept them).
            const tagNames: string[] = Array.isArray(data.tags) ? data.tags : [];
            if (tagNames.length > 0) {
                await Promise.allSettled(
                    tagNames.map((tagName) => tagRecord("task", created.id, { name: tagName }))
                );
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
                        <button type="button" className="flex items-center gap-2 px-5 py-2.5 hover:bg-muted dark:hover:bg-white/5 transition-all font-semibold text-sm border-r border-border dark:border-white/10">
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
                        <AddTaskModalContent onClose={handleClose} submitting={submitting} />
                    </form>
                </FormProvider>
            </DialogContent>
        </Dialog>
    )
}
