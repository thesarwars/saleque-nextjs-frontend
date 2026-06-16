"use client";

import React, { useEffect, useState } from "react";
import PriorityFlag from "@/public/assets/saleque-icons/PriorityFlag";
import TwoUser from "@/public/assets/saleque-icons/TwoUser";
import CalendarNew from "@/public/assets/saleque-icons/CalendarNew";
import PropertyFile from "@/public/assets/saleque-icons/PropertyFile";
import StageDiamond from "@/public/assets/saleque-icons/StageDiamond";

import {
  DropdownMenuSub,
  DropdownMenuSubTrigger,
  DropdownMenuSubContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
} from "@/components/ui/dropdown-menu";
import { Check } from "lucide-react";
import { cn } from "@/lib/utils";
import { listMembers } from "@/lib/workspace/api";
import { getActiveWorkspaceId } from "@/lib/auth/userProfile";
import type { MemberItem } from "@/lib/workspace/types";
import { listPipelines } from "@/lib/pipeline/api";
import type { PipelineStatus } from "@/lib/pipeline/types";
import { toast } from "sonner";

// ─── Public filter shape ───────────────────────────────────────────────────────

export interface TaskActiveFilters {
  /** Stage id — mapped to stage_id query param. */
  stageId: string;
  /** Priority label (High / Medium / Low). */
  priority: string;
  /** Assignee user_id UUID. */
  assigneeUserId: string;
  /** ISO datetime string — due_at_from query param. */
  dueDateFrom: string;
  /** ISO datetime string — due_at_to query param. */
  dueDateTo: string;
  /** Parent kind: "lead" | "account" | "deal". */
  parentKind: string;
  /** Parent record id UUID. */
  parentId: string;
}

export const EMPTY_TASK_FILTERS: TaskActiveFilters = {
  stageId: "",
  priority: "",
  assigneeUserId: "",
  dueDateFrom: "",
  dueDateTo: "",
  parentKind: "",
  parentId: "",
};

interface TasksFilterDropdownProps {
  onFilterChange: (updates: Partial<TaskActiveFilters>) => void;
  activeFilters: TaskActiveFilters;
}

const priorityOptions = ["High", "Medium", "Low"];

// ─── Sub-menu: Priority ────────────────────────────────────────────────────────

function PrioritySubMenu({
  activeFilters,
  onFilterChange,
}: TasksFilterDropdownProps) {
  return (
    <DropdownMenuSub>
      <DropdownMenuSubTrigger className="flex items-center gap-3 px-3 py-2 cursor-pointer">
        <PriorityFlag width={18} height={18} className="text-muted-foreground" />
        <span className="font-medium">Priority</span>
      </DropdownMenuSubTrigger>
      <DropdownMenuSubContent className="min-w-[150px] bg-white dark:bg-[#121212] border-border/50 dark:border-white/10 shadow-xl">
        {priorityOptions.map((option) => (
          <DropdownMenuItem
            key={option}
            onClick={() =>
              onFilterChange({ priority: activeFilters.priority === option ? "" : option })
            }
            className={cn(
              "flex items-center justify-between px-3 py-2 cursor-pointer transition-colors",
              activeFilters.priority === option && "bg-muted dark:bg-white/10 font-bold"
            )}
          >
            <span className="text-sm">{option}</span>
            {activeFilters.priority === option && (
              <Check className="w-4 h-4 text-primary" />
            )}
          </DropdownMenuItem>
        ))}
        {activeFilters.priority && (
          <>
            <DropdownMenuSeparator className="bg-border/50 dark:bg-white/5" />
            <DropdownMenuItem
              onClick={() => onFilterChange({ priority: "" })}
              className="px-3 py-2 text-xs text-muted-foreground hover:text-foreground cursor-pointer"
            >
              Clear Priority
            </DropdownMenuItem>
          </>
        )}
      </DropdownMenuSubContent>
    </DropdownMenuSub>
  );
}

// ─── Sub-menu: Assignee ────────────────────────────────────────────────────────

function AssigneeSubMenu({
  activeFilters,
  onFilterChange,
}: TasksFilterDropdownProps) {
  const [members, setMembers] = useState<MemberItem[]>([]);
  const [loaded, setLoaded] = useState(false);

  // Load on first render of this sub-menu (it may stay mounted)
  useEffect(() => {
    if (loaded) return;
    const workspaceId = getActiveWorkspaceId();
    if (!workspaceId) return;
    listMembers(workspaceId)
      .then((res) => setMembers(res.members))
      .catch(() => toast.error("Could not load workspace members."))
      .finally(() => setLoaded(true));
  }, [loaded]);

  const selectedMember = members.find(
    (m) => m.user_id === activeFilters.assigneeUserId
  );

  return (
    <DropdownMenuSub>
      <DropdownMenuSubTrigger className="flex items-center gap-3 px-3 py-2 cursor-pointer">
        <TwoUser width={18} height={18} className="text-muted-foreground" />
        <span className="font-medium">Assignee</span>
        {activeFilters.assigneeUserId && selectedMember && (
          <span className="ml-auto text-xs text-muted-foreground truncate max-w-[80px]">
            {selectedMember.full_name || selectedMember.email}
          </span>
        )}
      </DropdownMenuSubTrigger>
      <DropdownMenuSubContent className="min-w-[200px] bg-white dark:bg-[#121212] border-border/50 dark:border-white/10 shadow-xl max-h-[240px] overflow-y-auto">
        {!loaded ? (
          <DropdownMenuItem disabled className="px-3 py-2 text-xs text-muted-foreground">
            Loading…
          </DropdownMenuItem>
        ) : members.length === 0 ? (
          <DropdownMenuItem disabled className="px-3 py-2 text-xs text-muted-foreground">
            No members found.
          </DropdownMenuItem>
        ) : (
          members.map((member) => (
            <DropdownMenuItem
              key={member.user_id}
              onClick={() =>
                onFilterChange({
                  assigneeUserId:
                    activeFilters.assigneeUserId === member.user_id ? "" : member.user_id,
                })
              }
              className={cn(
                "flex items-center justify-between px-3 py-2 cursor-pointer transition-colors",
                activeFilters.assigneeUserId === member.user_id &&
                  "bg-muted dark:bg-white/10 font-bold"
              )}
            >
              <div className="flex flex-col min-w-0">
                <span className="text-sm truncate">
                  {member.full_name || member.email}
                </span>
                {member.full_name && (
                  <span className="text-xs text-muted-foreground truncate">
                    {member.email}
                  </span>
                )}
              </div>
              {activeFilters.assigneeUserId === member.user_id && (
                <Check className="w-4 h-4 text-primary shrink-0 ml-2" />
              )}
            </DropdownMenuItem>
          ))
        )}
        {activeFilters.assigneeUserId && (
          <>
            <DropdownMenuSeparator className="bg-border/50 dark:bg-white/5" />
            <DropdownMenuItem
              onClick={() => onFilterChange({ assigneeUserId: "" })}
              className="px-3 py-2 text-xs text-muted-foreground hover:text-foreground cursor-pointer"
            >
              Clear Assignee
            </DropdownMenuItem>
          </>
        )}
      </DropdownMenuSubContent>
    </DropdownMenuSub>
  );
}

// ─── Sub-menu: Due Date Range ──────────────────────────────────────────────────

function DueDateSubMenu({
  activeFilters,
  onFilterChange,
}: TasksFilterDropdownProps) {
  const [from, setFrom] = useState(
    activeFilters.dueDateFrom
      ? new Date(activeFilters.dueDateFrom).toISOString().slice(0, 10)
      : ""
  );
  const [to, setTo] = useState(
    activeFilters.dueDateTo
      ? new Date(activeFilters.dueDateTo).toISOString().slice(0, 10)
      : ""
  );

  const apply = () => {
    onFilterChange({
      dueDateFrom: from ? new Date(from).toISOString() : "",
      dueDateTo: to ? new Date(to).toISOString() : "",
    });
  };

  const clear = () => {
    setFrom("");
    setTo("");
    onFilterChange({ dueDateFrom: "", dueDateTo: "" });
  };

  const hasActive = !!(activeFilters.dueDateFrom || activeFilters.dueDateTo);

  return (
    <DropdownMenuSub>
      <DropdownMenuSubTrigger className="flex items-center gap-3 px-3 py-2 cursor-pointer">
        <CalendarNew width={18} height={18} className="text-muted-foreground" />
        <span className="font-medium">Due Date</span>
        {hasActive && (
          <span className="ml-auto text-xs text-muted-foreground">Active</span>
        )}
      </DropdownMenuSubTrigger>
      <DropdownMenuSubContent className="min-w-[200px] bg-white dark:bg-[#121212] border-border/50 dark:border-white/10 shadow-xl p-3 space-y-3">
        <div className="space-y-1">
          <label className="text-xs text-muted-foreground font-medium">From</label>
          <input
            type="date"
            value={from}
            onChange={(e) => setFrom(e.target.value)}
            className="w-full h-8 rounded-md border border-border/50 dark:border-white/10 bg-white dark:bg-[#1a1a1a] text-sm text-foreground dark:text-white px-2 focus:outline-none focus:ring-1 focus:ring-primary/40"
          />
        </div>
        <div className="space-y-1">
          <label className="text-xs text-muted-foreground font-medium">To</label>
          <input
            type="date"
            value={to}
            onChange={(e) => setTo(e.target.value)}
            className="w-full h-8 rounded-md border border-border/50 dark:border-white/10 bg-white dark:bg-[#1a1a1a] text-sm text-foreground dark:text-white px-2 focus:outline-none focus:ring-1 focus:ring-primary/40"
          />
        </div>
        <div className="flex gap-2 pt-1">
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              apply();
            }}
            className="flex-1 h-7 rounded-md bg-foreground dark:bg-white text-white dark:text-black text-xs font-semibold hover:opacity-90 transition-opacity"
          >
            Apply
          </button>
          {hasActive && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                clear();
              }}
              className="flex-1 h-7 rounded-md border border-border/50 dark:border-white/10 text-xs text-muted-foreground hover:text-foreground transition-colors"
            >
              Clear
            </button>
          )}
        </div>
      </DropdownMenuSubContent>
    </DropdownMenuSub>
  );
}

// ─── Sub-menu: Stage ──────────────────────────────────────────────────────────

function StageSubMenu({
  activeFilters,
  onFilterChange,
}: TasksFilterDropdownProps) {
  const [stages, setStages] = useState<PipelineStatus[]>([]);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    if (loaded) return;
    listPipelines("task")
      .then((pipelines) => setStages(pipelines.flatMap((p) => p.statuses)))
      .catch(() => {})
      .finally(() => setLoaded(true));
  }, [loaded]);

  const selectedStage = stages.find((s) => s.id === activeFilters.stageId);

  return (
    <DropdownMenuSub>
      <DropdownMenuSubTrigger className="flex items-center gap-3 px-3 py-2 cursor-pointer">
        <StageDiamond width={18} height={18} className="text-muted-foreground" />
        <span className="font-medium">Stage</span>
        {activeFilters.stageId && selectedStage && (
          <span className="ml-auto text-xs text-muted-foreground truncate max-w-[80px]">
            {selectedStage.name}
          </span>
        )}
      </DropdownMenuSubTrigger>
      <DropdownMenuSubContent className="min-w-[180px] bg-white dark:bg-[#121212] border-border/50 dark:border-white/10 shadow-xl max-h-[240px] overflow-y-auto">
        {!loaded ? (
          <DropdownMenuItem disabled className="px-3 py-2 text-xs text-muted-foreground">
            Loading…
          </DropdownMenuItem>
        ) : stages.length === 0 ? (
          <DropdownMenuItem disabled className="px-3 py-2 text-xs text-muted-foreground">
            No stages found.
          </DropdownMenuItem>
        ) : (
          stages.map((stage) => (
            <DropdownMenuItem
              key={stage.id}
              onClick={() =>
                onFilterChange({
                  stageId: activeFilters.stageId === stage.id ? "" : stage.id,
                })
              }
              className={cn(
                "flex items-center justify-between px-3 py-2 cursor-pointer transition-colors",
                activeFilters.stageId === stage.id && "bg-muted dark:bg-white/10 font-bold"
              )}
            >
              <span className="text-sm">{stage.name}</span>
              {activeFilters.stageId === stage.id && (
                <Check className="w-4 h-4 text-primary" />
              )}
            </DropdownMenuItem>
          ))
        )}
        {activeFilters.stageId && (
          <>
            <DropdownMenuSeparator className="bg-border/50 dark:bg-white/5" />
            <DropdownMenuItem
              onClick={() => onFilterChange({ stageId: "" })}
              className="px-3 py-2 text-xs text-muted-foreground hover:text-foreground cursor-pointer"
            >
              Clear Stage
            </DropdownMenuItem>
          </>
        )}
      </DropdownMenuSubContent>
    </DropdownMenuSub>
  );
}

// ─── Sub-menu: Parent Record ───────────────────────────────────────────────────

const parentKindOptions: { value: "lead" | "account" | "deal"; label: string }[] = [
  { value: "lead", label: "Lead" },
  { value: "account", label: "Account" },
  { value: "deal", label: "Deal" },
];

function ParentSubMenu({
  activeFilters,
  onFilterChange,
}: TasksFilterDropdownProps) {
  return (
    <DropdownMenuSub>
      <DropdownMenuSubTrigger className="flex items-center gap-3 px-3 py-2 cursor-pointer">
        <PropertyFile width={18} height={18} className="text-muted-foreground" />
        <span className="font-medium">Parent Kind</span>
        {activeFilters.parentKind && (
          <span className="ml-auto text-xs text-muted-foreground capitalize">
            {activeFilters.parentKind}
          </span>
        )}
      </DropdownMenuSubTrigger>
      <DropdownMenuSubContent className="min-w-[150px] bg-white dark:bg-[#121212] border-border/50 dark:border-white/10 shadow-xl">
        {parentKindOptions.map((opt) => (
          <DropdownMenuItem
            key={opt.value}
            onClick={() =>
              onFilterChange({
                parentKind: activeFilters.parentKind === opt.value ? "" : opt.value,
                // Clear parentId when kind changes so the old id is not sent
                parentId: "",
              })
            }
            className={cn(
              "flex items-center justify-between px-3 py-2 cursor-pointer transition-colors",
              activeFilters.parentKind === opt.value && "bg-muted dark:bg-white/10 font-bold"
            )}
          >
            <span className="text-sm">{opt.label}</span>
            {activeFilters.parentKind === opt.value && (
              <Check className="w-4 h-4 text-primary" />
            )}
          </DropdownMenuItem>
        ))}
        {activeFilters.parentKind && (
          <>
            <DropdownMenuSeparator className="bg-border/50 dark:bg-white/5" />
            <DropdownMenuItem
              onClick={() => onFilterChange({ parentKind: "", parentId: "" })}
              className="px-3 py-2 text-xs text-muted-foreground hover:text-foreground cursor-pointer"
            >
              Clear Parent
            </DropdownMenuItem>
          </>
        )}
      </DropdownMenuSubContent>
    </DropdownMenuSub>
  );
}

// ─── Main export ──────────────────────────────────────────────────────────────

export const TasksFilterDropdownItems = ({
  onFilterChange,
  activeFilters,
}: TasksFilterDropdownProps) => {
  return (
    <>
      <StageSubMenu activeFilters={activeFilters} onFilterChange={onFilterChange} />
      <PrioritySubMenu activeFilters={activeFilters} onFilterChange={onFilterChange} />
      <AssigneeSubMenu activeFilters={activeFilters} onFilterChange={onFilterChange} />
      <DueDateSubMenu activeFilters={activeFilters} onFilterChange={onFilterChange} />
      <ParentSubMenu activeFilters={activeFilters} onFilterChange={onFilterChange} />
    </>
  );
};
