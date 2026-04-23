"use client";

import React from "react";
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  DragEndEvent,
  Modifier,
} from "@dnd-kit/core";
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import PipelineStatusBar from "./PipelineStatusBar";
import { PipelineStatus } from "./PipelinesDemoData";


const restrictToVerticalAxis: Modifier = ({ transform }) => {
  return {
    ...transform,
    x: 0,
  };
};

interface PipelinesSortableListProps {
  items: PipelineStatus[];
  onReorder: (newItems: PipelineStatus[]) => void;
  onUpdateStatus: (id: string, updates: Partial<PipelineStatus>) => void;
  onDeleteStatus: (id: string) => void;
}

const PipelinesSortableList = ({
  items,
  onReorder,
  onUpdateStatus,
  onDeleteStatus,
}: PipelinesSortableListProps) => {
  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;

    if (over && active.id !== over.id) {
      const oldIndex = items.findIndex((item) => item.id === active.id);
      const newIndex = items.findIndex((item) => item.id === over.id);

      const reorderedItems = arrayMove(items, oldIndex, newIndex);
      onReorder(reorderedItems);
    }
  };

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={closestCenter}
      onDragEnd={handleDragEnd}
      modifiers={[restrictToVerticalAxis]}
    >
      <div className="flex flex-col gap-3">
        <SortableContext
          items={items.map((i) => i.id)}
          strategy={verticalListSortingStrategy}
        >
          {items.map((status) => (
            <PipelineStatusBar
              key={status.id}
              status={status}
              onUpdate={onUpdateStatus}
              onDelete={onDeleteStatus}
            />
          ))}
        </SortableContext>
      </div>
    </DndContext>
  );
};

export default PipelinesSortableList;
