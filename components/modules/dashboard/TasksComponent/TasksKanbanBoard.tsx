"use client";

import React, { useState, useMemo, useCallback, useRef } from "react";
import {
  DndContext,
  DragOverlay,
  DragStartEvent,
  DragEndEvent,
  PointerSensor,
  KeyboardSensor,
  useSensor,
  useSensors,
  closestCorners,
  defaultDropAnimationSideEffects,
} from "@dnd-kit/core";

import { tasksData as initialTasks, taskStages as stages, Task } from "./TasksDemoData";
import { TasksKanbanColumn } from "./TasksKanbanColumn";
import { TasksCardContent } from "./TasksCardContent";

interface TasksKanbanBoardProps {
  searchQuery?: string;
  activeFilters?: {
    status: string;
    priority: string;
    assignee: string;
    filter: string;
  };
}

const groupTasks = (tasks: Task[]): Record<string, Task[]> => {
  const groups: Record<string, Task[]> = {};
  stages.forEach((stage) => {
    groups[stage.id] = tasks.filter((t) => t.status.id === stage.id);
  });
  return groups;
};

export const TasksKanbanBoard = ({ searchQuery = "", activeFilters }: TasksKanbanBoardProps) => {
  const [columns, setColumns] = useState<Record<string, Task[]>>(() => groupTasks(initialTasks));
  const [activeTask, setActiveTask] = useState<Task | null>(null);

  const activeIdRef = useRef<string | null>(null);
  const sourceColumnRef = useRef<string | null>(null);

  const sensorOptions = useMemo(() => ({ activationConstraint: { distance: 10 } }), []);
  const sensors = useSensors(
    useSensor(PointerSensor, sensorOptions),
    useSensor(KeyboardSensor)
  );

  const sortedStages = useMemo(() => [...stages].sort((a, b) => a.order - b.order), []);

  const handleDragStart = useCallback((event: DragStartEvent) => {
    const { active } = event;
    const task = active.data.current?.task as Task | undefined;

    if (task) {
      activeIdRef.current = active.id as string;
      sourceColumnRef.current = task.status.id;
      setActiveTask(task);
    }
    document.body.style.cursor = "grabbing";
  }, []);

  const handleDragEnd = useCallback((event: DragEndEvent) => {
    const { active, over } = event;
    
    setActiveTask(null);
    document.body.style.cursor = "";

    if (!over) {
      activeIdRef.current = null;
      sourceColumnRef.current = null;
      return;
    }

    const currentActiveId = active.id as string;
    const overId = over.id as string;
    const sourceId = sourceColumnRef.current;
    let destId = overId;

    if (over.data.current?.type === "Task") {
      destId = over.data.current.task.status.id;
    }

    if (!sourceId || !destId) return;

    setColumns((prev) => {
      if (sourceId === destId) {
        const sourceList = [...prev[sourceId]];
        const activeIndex = sourceList.findIndex((t) => t.id === currentActiveId);
        const overIndex = sourceList.findIndex((t) => t.id === overId);
        if (activeIndex === -1) return prev;
        
        const [movedTask] = sourceList.splice(activeIndex, 1);
        const finalIndex = overIndex === -1 ? sourceList.length : overIndex;
        sourceList.splice(finalIndex, 0, movedTask);
        
        return { ...prev, [sourceId]: sourceList };
      }

      const sourceList = [...prev[sourceId]];
      const destList = [...prev[destId]];
      const activeIndex = sourceList.findIndex((t) => t.id === currentActiveId);
      if (activeIndex === -1) return prev;

      const [movedTask] = sourceList.splice(activeIndex, 1);
      const overIndex = destList.findIndex((t) => t.id === overId);
      const finalIndex = overIndex === -1 ? destList.length : overIndex;
      
      const updatedTask = { 
        ...movedTask, 
        status: stages.find(s => s.id === destId) || movedTask.status 
      };
      
      destList.splice(finalIndex, 0, updatedTask);

      return {
        ...prev,
        [sourceId]: sourceList,
        [destId]: destList,
      };
    });

    activeIdRef.current = null;
    sourceColumnRef.current = null;
  }, []);

  const columnList = useMemo(() => (
    <div className="flex gap-6 h-full min-w-max px-2 pt-2">
      {sortedStages.map((stage) => (
        <TasksKanbanColumn
          key={stage.id}
          stage={stage}
          tasks={columns[stage.id] ?? []}
          searchQuery={searchQuery}
          activeFilters={activeFilters}
        />
      ))}
    </div>
  ), [sortedStages, columns, searchQuery, activeFilters]);

  const dropAnimation = useMemo(
    () => ({
      sideEffects: defaultDropAnimationSideEffects({
        styles: { active: { opacity: "0.4" } },
      }),
    }),
    []
  );

  return (
    <DndContext
      id="tasks-kanban-dnd"
      sensors={sensors}
      collisionDetection={closestCorners}
      onDragStart={handleDragStart}
      onDragEnd={handleDragEnd}
    >
      <div className="relative w-full h-full overflow-x-auto overflow-y-hidden pb-5 mt-4 custom-scrollbar">
        {columnList}
      </div>

      <DragOverlay dropAnimation={dropAnimation}>
        {activeTask ? (
          <div className="w-[300px] cursor-grabbing shadow-2xl scale-105 pointer-events-none ring-2 ring-blue-500/20 rounded-xl">
            <TasksCardContent task={activeTask} />
          </div>
        ) : null}
      </DragOverlay>
    </DndContext>
  );
};

TasksKanbanBoard.displayName = "TasksKanbanBoard";
