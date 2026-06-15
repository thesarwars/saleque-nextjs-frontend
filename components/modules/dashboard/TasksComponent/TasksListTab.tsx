"use client";

import React, { useMemo, useState, useCallback } from "react";
import { toast } from "sonner";
import type { Task } from "@/lib/task/types";
import { TaskConflict } from "@/lib/task/types";
import { updateTask } from "@/lib/task/api";
import type { PipelineStatus } from "@/lib/pipeline/types";
import { TableComponent, TableHeader } from "@/components/shared/CommonPageComponent/TableComponent";
import { TasksTableRow } from "./TasksTableRow";
import ArrowUpDown from "@/public/assets/saleque-icons/ArrowUpDown";

interface TasksListTabProps {
  tasks: Task[];
  stages?: PipelineStatus[];
  /** Called after a stage change resolves so the page can refetch server state. */
  onTaskUpdated?: () => void;
}

export const TasksListTab = ({ tasks, stages = [], onTaskUpdated }: TasksListTabProps) => {
  // Local copy so inline stage changes apply optimistically.
  const [rows, setRows] = useState<Task[]>(tasks);
  // Keep local rows in sync when the parent reloads.
  React.useEffect(() => setRows(tasks), [tasks]);

  const headers: TableHeader[] = useMemo(
    () => [
      { label: "Task", icon: <ArrowUpDown width={14} height={14} color="currentColor" /> },
      { label: "Assigned To" },
      { label: "Due Date", align: "center" },
      { label: "Estimate", align: "center" },
      { label: "Spent", align: "center" },
      { label: "Status", align: "center" },
      { label: "Priority", align: "center" },
      { label: "Updated", align: "center" },
    ],
    []
  );

  const handleStageChange = useCallback(
    (taskId: string, stageId: string) => {
      const task = rows.find((t) => t.id === taskId);
      if (!task || task.stageId === stageId) return;
      const snapshot = rows;

      // Optimistic update
      setRows((prev) => prev.map((t) => (t.id === taskId ? { ...t, stageId } : t)));

      updateTask(taskId, { stage_id: stageId }, task.updatedAt)
        .then((server) => {
          setRows((prev) => prev.map((t) => (t.id === taskId ? server : t)));
          onTaskUpdated?.();
        })
        .catch((err: unknown) => {
          setRows(snapshot); // rollback
          if (err instanceof TaskConflict) {
            toast.error(
              "This task was updated by someone else. The change was reverted — refresh to see the current state.",
              { duration: 8000 }
            );
          } else {
            toast.error(err instanceof Error ? err.message : "Failed to change stage.");
          }
        });
    },
    [rows, onTaskUpdated]
  );

  return (
    <TableComponent
      headers={headers}
      items={rows}
      RowComponent={TasksTableRow}
      rowProps={{ stages, onStageChange: handleStageChange }}
    />
  );
};
