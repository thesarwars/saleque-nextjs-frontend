"use client";

import React from "react";
import PipelinesManagement from "./PipelinesManagement";
import PipelinesSortableList from "./PipelinesSortableList";
import NewPipelineStatusInput from "./NewPipelineStatusInput";
import { Pipeline, PipelineStatus } from "./PipelinesDemoData";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { Can } from "@/components/shared/Can";

interface CategoryContentProps {
  pipelines: Pipeline[];
  activePipelineId: string;
  statuses: PipelineStatus[];
  hasChanges: boolean;
  isDefault?: boolean;
  onPipelineChange: (id: string) => void;
  onAddPipeline: () => void;
  onReorder: (newItems: PipelineStatus[]) => void;
  onUpdateStatus: (id: string, updates: Partial<PipelineStatus>) => void;
  onDeleteStatus: (id: string) => void;
  onAddStatus: (status: { name: string; color: string }) => void;
  onSave: () => void;
  onCancel: () => void;
}

const CategoryContent = ({
  pipelines,
  activePipelineId,
  statuses,
  hasChanges,
  isDefault = false,
  onPipelineChange,
  onAddPipeline,
  onReorder,
  onUpdateStatus,
  onDeleteStatus,
  onAddStatus,
  onSave,
  onCancel,
}: CategoryContentProps) => {
  return (
    <div className="flex flex-col h-full bg-white dark:bg-[#10100f] border border-border/50 dark:border-white/5 rounded-2xl p-4 sm:p-8 shadow-sm relative overflow-hidden">
      <PipelinesManagement
        pipelines={pipelines}
        activePipelineId={activePipelineId}
        onPipelineChange={onPipelineChange}
        onAddPipeline={onAddPipeline}
      />

      <div className="flex-1 overflow-y-auto min-h-[400px] mb-10 space-y-4 max-w-[550px]">
        <PipelinesSortableList
          items={statuses}
          onReorder={onReorder}
          onUpdateStatus={onUpdateStatus}
          onDeleteStatus={onDeleteStatus}
        />
        {!isDefault && <NewPipelineStatusInput onAdd={onAddStatus} />}
      </div>

      {/* Footer Actions - Fixed at bottom of container */}
      <Can perm="manage:pipeline:workspace">
        <div className="flex justify-end gap-3 pt-6 border-t border-border dark:border-white/10 bg-white dark:bg-[#10100f] z-10 w-full">
          <Button
            variant="outline"
            onClick={onCancel}
            disabled={!hasChanges}
            className={cn(
              "flex-1 sm:flex-none justify-center px-6 sm:px-10 py-4 sm:py-6 rounded-xl text-md font-semibold transition-all border-border dark:border-white/10",
              !hasChanges && "opacity-50 grayscale"
            )}
          >
            Cancel
          </Button>
          <Button
            onClick={onSave}
            disabled={!hasChanges}
            className={cn(
              "flex-1 sm:flex-none justify-center bg-[#f8a982] hover:bg-[#f8a982]/90 text-black px-6 sm:px-10 py-4 sm:py-6 rounded-xl text-md font-semibold transition-all shadow-lg active:scale-95 border-none",
              !hasChanges && "opacity-50 grayscale cursor-not-allowed"
            )}
          >
            Update
          </Button>
        </div>
      </Can>
    </div>
  );
};

export const DealContent = (props: CategoryContentProps) => <CategoryContent {...props} />;
export const TaskContent = (props: CategoryContentProps) => <CategoryContent {...props} />;
