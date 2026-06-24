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

interface EditTaskModalProps {
    task: Task;
    open: boolean;
    onOpenChange: (open: boolean) => void;
    /** Called after a successful save so the parent can refetch. */
    onSaved?: () => void;
}

const buildDefaults = (task: Task) => {
    const sec = task.estimateSeconds ?? 0;
    return {
        title: task.name,
        description: task.description ?? "",
        // Real UUID from the task — AssigneePicker will match it against member list
        assigneeUserId: task.assigneeUserId ?? null as string | null,
        dueDate: task.dueAt ?? "",
        estimateHours: sec >= 3600 ? String(Math.floor(sec / 3600)) : "",
        estimateMinutes: Math.floor((sec % 3600) / 60)
            ? String(Math.floor((sec % 3600) / 60))
            : "",
        priority: task.priority || "Medium",
        // Prefill parent from the existing task
        parentKind: task.parentKind ?? null as string | null,
        parentId: task.parentId ?? null as string | null,
        tags: [] as string[],
    };
};

export const EditTaskModal = ({ task, open, onOpenChange, onSaved }: EditTaskModalProps) => {
    const [submitting, setSubmitting] = useState(false)

    const methods = useForm({ defaultValues: buildDefaults(task) })

    // Re-seed the form whenever the modal opens or the task identity changes,
    // so it always reflects the latest server values.
    useEffect(() => {
        if (open) methods.reset(buildDefaults(task))
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [open, task.id, task.updatedAt])

    const onSubmit = async (data: FieldValues) => {
        const name = String(data.title ?? "").trim();
        if (!name) {
            toast.error("Task title is required.");
            return;
        }

        const updates: TaskUpdatePayload = {};
        if (name !== task.name) updates.name = name;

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

        // assigneeUserId is a real UUID from AssigneePicker (or null for "unassigned").
        const newAssignee = data.assigneeUserId ?? null;
        if (newAssignee !== task.assigneeUserId) {
            updates.assignee_user_id = newAssignee;
        }

        // parent_kind + parent_id — always paired or both null.
        const newParentKind = (data.parentKind as string | null) ?? null;
        const newParentId = (data.parentId as string | null) ?? null;
        const curParentKind = task.parentKind ?? null;
        const curParentId = task.parentId ?? null;
        if (newParentKind !== curParentKind || newParentId !== curParentId) {
            updates.parent_kind = newParentKind;
            updates.parent_id = newParentId;
        }

        if (Object.keys(updates).length === 0) {
            toast.info("No changes to save.");
            onOpenChange(false);
            return;
        }

        setSubmitting(true);
        try {
            await updateTask(task.id, updates, task.updatedAt);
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
                        />
                    </form>
                </FormProvider>
            </DialogContent>
        </Dialog>
    )
}
