/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import React, { memo } from "react";
import { useSortable } from "@dnd-kit/sortable";
import { Task } from "./TasksDemoData";
import { TasksCardContent } from "./TasksCardContent";
import Link from "next/link";

interface TasksKanbanCardProps {
  task: Task;
  isDragging?: boolean;
}

const TasksKanbanCardUI = memo(({ 
  task, 
  attributes, 
  listeners, 
}: { 
  task: Task; 
  attributes: any; 
  listeners: any; 
}) => {
  return (
    <div className="relative w-full group select-none outline-none">
      <Link
        href={`/task/${task?.id}`}
        className="block active:scale-[0.98] transition-transform"
      >
        <div
          {...attributes}
          {...listeners}
          className="rounded-xl cursor-grab active:cursor-grabbing"
        >
          <TasksCardContent task={task} />
        </div>
      </Link>
    </div>
  );
}, (prev, next) => prev.task === next.task);

TasksKanbanCardUI.displayName = "TasksKanbanCardUI";

export const TasksKanbanCard = memo(({ task }: TasksKanbanCardProps) => {
  const {
    attributes,
    listeners,
    setNodeRef,
    isDragging,
  } = useSortable({
    id: task.id,
    data: { type: "Task", task },
  });

  const style: React.CSSProperties = {
    opacity: isDragging ? 0.35 : 1,
    transition: "opacity 200ms ease",
  };

  return (
    <div ref={setNodeRef} style={style}>
      <TasksKanbanCardUI 
        task={task} 
        attributes={attributes} 
        listeners={listeners} 
      />
    </div>
  );
}, (prev, next) => {
  return prev.task === next.task;
});

TasksKanbanCard.displayName = "TasksKanbanCard";
