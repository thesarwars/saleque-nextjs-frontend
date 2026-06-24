"use client";

import React from "react";
import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Pipeline } from "./PipelinesDemoData";
import { Can } from "@/components/shared/Can";

interface PipelinesManagementProps {
  pipelines: Pipeline[];
  activePipelineId: string;
  onPipelineChange: (id: string) => void;
  onAddPipeline: () => void;
}

const PipelinesManagement = ({
  pipelines,
  activePipelineId,
  onPipelineChange,
  onAddPipeline,
}: PipelinesManagementProps) => {
  return (
    <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-4 mb-6 pb-4  border-b border-border dark:border-white/10">
      <div className="flex items-center gap-4 flex-1">
        <h3 className="text-xl font-bold text-foreground dark:text-white">
          Pipelines Management
        </h3>
      <div className="xl:block hidden">
          <Select value={activePipelineId} onValueChange={onPipelineChange}>
          <SelectTrigger className="w-[200px] bg-muted/20 dark:bg-white/5 border-border dark:border-white/10 rounded-xl h-11 text-sm font-medium">
            <SelectValue placeholder="Select Pipeline" />
          </SelectTrigger>
          <SelectContent className="bg-white dark:bg-[#1a1a1a] border-border dark:border-white/10 rounded-xl overflow-hidden shadow-xl">
            {pipelines.map((pipeline) => (
              <SelectItem
                key={pipeline.id}
                value={pipeline.id}
                className="hover:bg-muted dark:hover:bg-white/5 py-3 transition-colors cursor-pointer"
              >
                {pipeline.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
      </div>


<div className="flex flex-col sm:flex-row sm:items-center gap-3 w-full xl:w-auto">
  <div className="xl:hidden block w-full sm:w-auto">
          <Select value={activePipelineId} onValueChange={onPipelineChange}>
          <SelectTrigger className="w-full sm:w-[200px] bg-muted/20 dark:bg-white/5 border-border dark:border-white/10 rounded-xl h-11 text-sm font-medium">
            <SelectValue placeholder="Select Pipeline" />
          </SelectTrigger>
          <SelectContent className="bg-white dark:bg-[#1a1a1a] border-border dark:border-white/10 rounded-xl overflow-hidden shadow-xl">
            {pipelines.map((pipeline) => (
              <SelectItem
                key={pipeline.id}
                value={pipeline.id}
                className="hover:bg-muted dark:hover:bg-white/5 py-3 transition-colors cursor-pointer"
              >
                {pipeline.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
      <Can perm="manage:pipeline:workspace">
        <Button
          onClick={onAddPipeline}
          className="w-full sm:w-auto justify-center bg-[#f8a982] hover:bg-[#f8a982]/90 text-black px-6 py-5 rounded-xl text-sm font-bold flex items-center gap-2 transition-all shadow-lg active:scale-95 border-none"
        >
          <Plus size={18} />
          Add Pipeline
        </Button>
      </Can>
</div>
    </div>
  );
};

export default PipelinesManagement;
