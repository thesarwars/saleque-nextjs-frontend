"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Pencil, Trash2 } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import DotsThreeVertical from "@/public/assets/saleque-icons/DotsThreeVertical";
import DeleteConfirmationModal from "@/components/shared/CommonPageComponent/DeleteConfirmationModal";
import { EditTaskModal } from "../AddTaskModal/EditTaskModal";
import { deleteTask } from "@/lib/task/api";
import type { Task } from "@/lib/task/types";

interface TaskActionsDropdownProps {
  task: Task;
  /** Refetch the task after a successful edit. */
  onRefresh?: () => void;
  /** Navigate to the task list after a delete (detail page). Cards keep the user in place. */
  redirectOnDelete?: boolean;
  /** Override the trigger button styling (e.g. compact card variant). */
  triggerClassName?: string;
  iconSize?: number;
}

const DEFAULT_TRIGGER_CLASS =
  "p-2.5 text-muted-foreground hover:text-foreground dark:hover:text-white hover:bg-white/5 border border-border/50 dark:border-white/20 rounded-lg transition-colors";

const TaskActionsDropdown = ({
  task,
  onRefresh,
  redirectOnDelete = true,
  triggerClassName,
  iconSize = 18,
}: TaskActionsDropdownProps) => {
  const router = useRouter();
  const [editOpen, setEditOpen] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const handleDelete = async () => {
    setDeleting(true);
    try {
      await deleteTask(task.id);
      toast.success("Task deleted.");
      setConfirmOpen(false);
      window.dispatchEvent(new Event("data-refresh"));
      if (redirectOnDelete) router.push("/tasks/list");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to delete task.");
    } finally {
      setDeleting(false);
    }
  };

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <button
            className={triggerClassName ?? DEFAULT_TRIGGER_CLASS}
            aria-label="Task options"
          >
            <DotsThreeVertical width={iconSize} height={iconSize} color="currentColor" />
          </button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-44">
          <DropdownMenuItem onSelect={() => setEditOpen(true)}>
            <Pencil className="w-4 h-4 mr-2" />
            Edit task
          </DropdownMenuItem>
          <DropdownMenuSeparator />
          <DropdownMenuItem
            onSelect={() => setConfirmOpen(true)}
            className="text-red-500 focus:text-red-500"
          >
            <Trash2 className="w-4 h-4 mr-2" />
            Move to Trash
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>

      <EditTaskModal
        task={task}
        open={editOpen}
        onOpenChange={setEditOpen}
        onSaved={onRefresh}
      />

      <DeleteConfirmationModal
        isOpen={confirmOpen}
        onClose={() => setConfirmOpen(false)}
        onConfirm={handleDelete}
        title="Delete Task"
        title="Move to Trash"
        message={`Move "${task.name}" to trash? You can restore it from the Trash page within 30 days.`}
        confirmLabel="Move to Trash"
        isLoading={deleting}
      />
    </>
  );
};

export default TaskActionsDropdown;
