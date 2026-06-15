"use client";

import React from "react";
import StageDiamond from "@/public/assets/saleque-icons/StageDiamond";
import PriorityFlag from "@/public/assets/saleque-icons/PriorityFlag";
import Tag from "@/public/assets/saleque-icons/Tag";
import Globe from "@/public/assets/saleque-icons/Globe";
import User from "@/public/assets/saleque-icons/User";
import Pipelines from "@/public/assets/saleque-icons/Pipelines";
import CalendarNew from "@/public/assets/saleque-icons/CalendarNew";
import {
  DropdownMenuSub,
  DropdownMenuSubTrigger,
  DropdownMenuSubContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
} from "@/components/ui/dropdown-menu";
import { Check } from "lucide-react";
import { cn } from "@/lib/utils";
import { listPipelines } from "@/lib/pipeline/api";
import { listTags } from "@/lib/tag/api";
import type { Pipeline, PipelineStatus } from "@/lib/pipeline/types";

// ─── Filter state type ─────────────────────────────────────────────────────────

export interface DealsFilterState {
  stage: string;      // stage_id (UUID) or "" for none
  pipeline: string;   // pipeline_id (UUID) or "" for none
  owner: string;      // owner_user_id or "" for none
  priority: string;   // "High" | "Medium" | "Low" or "" (matches stored value)
  source: string;     // free-text or ""
  tag: string;        // tag_id (UUID) or ""
  closeDateFrom: string; // "YYYY-MM-DD" or ""
  closeDateTo: string;   // "YYYY-MM-DD" or ""
}

export type DealsFilterKey = keyof DealsFilterState;

interface DealsFilterDropdownProps {
  onFilterChange: (key: DealsFilterKey, value: string) => void;
  activeFilters: DealsFilterState;
}

const priorityOptions = [
  // Values match the stored Deal.priority exactly (backend filter is case-sensitive).
  { label: "High",   value: "High" },
  { label: "Medium", value: "Medium" },
  { label: "Low",    value: "Low" },
];

const sourceOptions = ["Webinar", "Website", "Referral", "Cold Call", "LinkedIn", "Email", "Event"];

export const DealsFilterDropdownItems = ({
  onFilterChange,
  activeFilters,
}: DealsFilterDropdownProps) => {
  const [pipelines, setPipelines] = React.useState<Pipeline[]>([]);
  const [stageOptions, setStageOptions] = React.useState<PipelineStatus[]>([]);
  const [tagOptions, setTagOptions] = React.useState<{ id: string; name: string }[]>([]);

  // Load pipelines (deal kind) once
  React.useEffect(() => {
    listPipelines("deal")
      .then((data) => {
        setPipelines(data);
        // Flatten all stages across all pipelines for the stage filter
        const allStages = data.flatMap((p) => p.statuses);
        setStageOptions(allStages);
      })
      .catch(() => {});
  }, []);

  // Load tags once
  React.useEffect(() => {
    listTags({ limit: 50 })
      .then((res) => setTagOptions(res.items.map((t) => ({ id: t.id, name: t.name }))))
      .catch(() => {});
  }, []);

  return (
    <>
      {/* Pipeline Sub-menu */}
      <DropdownMenuSub>
        <DropdownMenuSubTrigger className="flex items-center gap-3 px-3 py-2 cursor-pointer focus:bg-muted dark:focus:bg-white/5 transition-colors">
          <Pipelines width={18} height={18} className="text-muted-foreground" />
          <span className="font-medium">Pipeline</span>
        </DropdownMenuSubTrigger>
        <DropdownMenuSubContent className="min-w-[180px] bg-white dark:bg-[#121212] border-border/50 dark:border-white/10 shadow-xl overflow-hidden rounded-xl">
          {pipelines.length === 0 && (
            <DropdownMenuItem disabled className="px-3 py-2 text-xs text-muted-foreground">
              Loading…
            </DropdownMenuItem>
          )}
          {pipelines.map((p) => (
            <DropdownMenuItem
              key={p.id}
              onClick={() => onFilterChange("pipeline", activeFilters.pipeline === p.id ? "" : p.id)}
              className={cn(
                "flex items-center justify-between px-3 py-2 cursor-pointer transition-colors",
                activeFilters.pipeline === p.id && "bg-muted dark:bg-white/10 font-bold"
              )}
            >
              <span className="text-sm">{p.name}</span>
              {activeFilters.pipeline === p.id && <Check className="w-4 h-4 text-primary" />}
            </DropdownMenuItem>
          ))}
          {activeFilters.pipeline && (
            <>
              <DropdownMenuSeparator className="bg-border/50 dark:bg-white/5" />
              <DropdownMenuItem
                onClick={() => onFilterChange("pipeline", "")}
                className="px-3 py-2 text-xs text-muted-foreground hover:text-foreground cursor-pointer"
              >
                Clear Pipeline
              </DropdownMenuItem>
            </>
          )}
        </DropdownMenuSubContent>
      </DropdownMenuSub>

      {/* Stage Sub-menu */}
      <DropdownMenuSub>
        <DropdownMenuSubTrigger className="flex items-center gap-3 px-3 py-2 cursor-pointer focus:bg-muted dark:focus:bg-white/5 transition-colors">
          <StageDiamond width={18} height={18} className="text-muted-foreground" />
          <span className="font-medium">Stage</span>
        </DropdownMenuSubTrigger>
        <DropdownMenuSubContent className="min-w-[170px] bg-white dark:bg-[#121212] border-border/50 dark:border-white/10 shadow-xl overflow-hidden rounded-xl">
          {stageOptions.length === 0 && (
            <DropdownMenuItem disabled className="px-3 py-2 text-xs text-muted-foreground">
              Loading…
            </DropdownMenuItem>
          )}
          {stageOptions.map((s) => (
            <DropdownMenuItem
              key={s.id}
              onClick={() => onFilterChange("stage", activeFilters.stage === s.id ? "" : s.id)}
              className={cn(
                "flex items-center justify-between px-3 py-2 cursor-pointer transition-colors",
                activeFilters.stage === s.id && "bg-muted dark:bg-white/10 font-bold"
              )}
            >
              <span className="text-sm">{s.name}</span>
              {activeFilters.stage === s.id && <Check className="w-4 h-4 text-primary" />}
            </DropdownMenuItem>
          ))}
          {activeFilters.stage && (
            <>
              <DropdownMenuSeparator className="bg-border/50 dark:bg-white/5" />
              <DropdownMenuItem
                onClick={() => onFilterChange("stage", "")}
                className="px-3 py-2 text-xs text-muted-foreground hover:text-foreground cursor-pointer"
              >
                Clear Stage
              </DropdownMenuItem>
            </>
          )}
        </DropdownMenuSubContent>
      </DropdownMenuSub>

      {/* Priority Sub-menu */}
      <DropdownMenuSub>
        <DropdownMenuSubTrigger className="flex items-center gap-3 px-3 py-2 cursor-pointer focus:bg-muted dark:focus:bg-white/5 transition-colors">
          <PriorityFlag width={18} height={18} className="text-muted-foreground" />
          <span className="font-medium">Priority</span>
        </DropdownMenuSubTrigger>
        <DropdownMenuSubContent className="min-w-[150px] bg-white dark:bg-[#121212] border-border/50 dark:border-white/10 shadow-xl overflow-hidden rounded-xl">
          {priorityOptions.map((o) => (
            <DropdownMenuItem
              key={o.value}
              onClick={() => onFilterChange("priority", activeFilters.priority === o.value ? "" : o.value)}
              className={cn(
                "flex items-center justify-between px-3 py-2 cursor-pointer transition-colors",
                activeFilters.priority === o.value && "bg-muted dark:bg-white/10 font-bold"
              )}
            >
              <span className="text-sm">{o.label}</span>
              {activeFilters.priority === o.value && <Check className="w-4 h-4 text-primary" />}
            </DropdownMenuItem>
          ))}
          {activeFilters.priority && (
            <>
              <DropdownMenuSeparator className="bg-border/50 dark:bg-white/5" />
              <DropdownMenuItem
                onClick={() => onFilterChange("priority", "")}
                className="px-3 py-2 text-xs text-muted-foreground hover:text-foreground cursor-pointer"
              >
                Clear Priority
              </DropdownMenuItem>
            </>
          )}
        </DropdownMenuSubContent>
      </DropdownMenuSub>

      {/* Source Sub-menu */}
      <DropdownMenuSub>
        <DropdownMenuSubTrigger className="flex items-center gap-3 px-3 py-2 cursor-pointer focus:bg-muted dark:focus:bg-white/5 transition-colors">
          <Globe width={18} height={18} className="text-muted-foreground" />
          <span className="font-medium">Source</span>
        </DropdownMenuSubTrigger>
        <DropdownMenuSubContent className="min-w-[180px] bg-white dark:bg-[#121212] border-border/50 dark:border-white/10 shadow-xl overflow-hidden rounded-xl">
          {sourceOptions.map((option) => (
            <DropdownMenuItem
              key={option}
              onClick={() => onFilterChange("source", activeFilters.source === option ? "" : option)}
              className={cn(
                "flex items-center justify-between px-3 py-2 cursor-pointer transition-colors",
                activeFilters.source === option && "bg-muted dark:bg-white/10 font-bold"
              )}
            >
              <span className="text-sm">{option}</span>
              {activeFilters.source === option && <Check className="w-4 h-4 text-primary" />}
            </DropdownMenuItem>
          ))}
          {activeFilters.source && (
            <>
              <DropdownMenuSeparator className="bg-border/50 dark:bg-white/5" />
              <DropdownMenuItem
                onClick={() => onFilterChange("source", "")}
                className="px-3 py-2 text-xs text-muted-foreground hover:text-foreground cursor-pointer"
              >
                Clear Source
              </DropdownMenuItem>
            </>
          )}
        </DropdownMenuSubContent>
      </DropdownMenuSub>

      {/* Owner filter — placeholder until user list API lands */}
      <DropdownMenuSub>
        <DropdownMenuSubTrigger className="flex items-center gap-3 px-3 py-2 cursor-pointer focus:bg-muted dark:focus:bg-white/5 transition-colors">
          <User width={18} height={18} className="text-muted-foreground" />
          <span className="font-medium">Owner</span>
        </DropdownMenuSubTrigger>
        <DropdownMenuSubContent className="min-w-[200px] bg-white dark:bg-[#121212] border-border/50 dark:border-white/10 shadow-xl overflow-hidden rounded-xl">
          <DropdownMenuItem disabled className="px-3 py-2 text-xs text-muted-foreground">
            Owner filter — coming soon
          </DropdownMenuItem>
        </DropdownMenuSubContent>
      </DropdownMenuSub>

      {/* Close Date Range — inline date inputs */}
      <DropdownMenuSub>
        <DropdownMenuSubTrigger className="flex items-center gap-3 px-3 py-2 cursor-pointer focus:bg-muted dark:focus:bg-white/5 transition-colors">
          <CalendarNew width={18} height={18} className="text-muted-foreground" />
          <span className="font-medium">Close Date</span>
        </DropdownMenuSubTrigger>
        <DropdownMenuSubContent className="min-w-[220px] bg-white dark:bg-[#121212] border-border/50 dark:border-white/10 shadow-xl overflow-hidden rounded-xl p-3">
          <div className="flex flex-col gap-2">
            <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">
              From
            </label>
            <input
              type="date"
              value={activeFilters.closeDateFrom}
              onChange={(e) => onFilterChange("closeDateFrom", e.target.value)}
              className="px-2 py-1 text-sm rounded border border-border/50 dark:border-white/10 bg-transparent dark:text-white outline-none focus:border-foreground/30"
            />
            <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mt-1">
              To
            </label>
            <input
              type="date"
              value={activeFilters.closeDateTo}
              onChange={(e) => onFilterChange("closeDateTo", e.target.value)}
              className="px-2 py-1 text-sm rounded border border-border/50 dark:border-white/10 bg-transparent dark:text-white outline-none focus:border-foreground/30"
            />
            {(activeFilters.closeDateFrom || activeFilters.closeDateTo) && (
              <button
                onClick={() => {
                  onFilterChange("closeDateFrom", "");
                  onFilterChange("closeDateTo", "");
                }}
                className="text-xs text-muted-foreground hover:text-foreground transition-colors text-left mt-1"
              >
                Clear dates
              </button>
            )}
          </div>
        </DropdownMenuSubContent>
      </DropdownMenuSub>

      {/* Tags Sub-menu */}
      <DropdownMenuSub>
        <DropdownMenuSubTrigger className="flex items-center gap-3 px-3 py-2 cursor-pointer focus:bg-muted dark:focus:bg-white/5 transition-colors">
          <Tag width={18} height={18} className="text-muted-foreground" />
          <span className="font-medium">Tag</span>
        </DropdownMenuSubTrigger>
        <DropdownMenuSubContent className="min-w-[160px] max-h-64 overflow-y-auto bg-white dark:bg-[#121212] border-border/50 dark:border-white/10 shadow-xl rounded-xl">
          {tagOptions.length === 0 && (
            <DropdownMenuItem disabled className="px-3 py-2 text-xs text-muted-foreground">
              No tags yet
            </DropdownMenuItem>
          )}
          {tagOptions.map((option) => (
            <DropdownMenuItem
              key={option.id}
              onClick={() => onFilterChange("tag", activeFilters.tag === option.id ? "" : option.id)}
              className={cn(
                "flex items-center justify-between px-3 py-2 cursor-pointer transition-colors",
                activeFilters.tag === option.id && "bg-muted dark:bg-white/10 font-bold"
              )}
            >
              <span className="text-sm">{option.name}</span>
              {activeFilters.tag === option.id && <Check className="w-4 h-4 text-primary" />}
            </DropdownMenuItem>
          ))}
          {activeFilters.tag && (
            <>
              <DropdownMenuSeparator className="bg-border/50 dark:bg-white/5" />
              <DropdownMenuItem
                onClick={() => onFilterChange("tag", "")}
                className="px-3 py-2 text-xs text-muted-foreground hover:text-foreground cursor-pointer"
              >
                Clear Tag
              </DropdownMenuItem>
            </>
          )}
        </DropdownMenuSubContent>
      </DropdownMenuSub>
    </>
  );
};
