"use client";

import React, { useState, useEffect, useCallback } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { PanelRightOpen } from "lucide-react";
import { toast } from "sonner";
import type { Task } from "@/lib/task/types";
import { TaskConflict, TimerRunningError } from "@/lib/task/types";
import { startTimer, stopTimer, completeTask, updateTask } from "@/lib/task/api";
import { formatSeconds } from "../TasksTableRow";

import { DetailsTabs } from "../../../../shared/CommonPageDetailsComponent/DetailsTabs";
import { DetailsSidebar } from "../../../../shared/CommonPageDetailsComponent/DetailsSidebar";

import TaskDetailsHeader from "./TaskDetailsHeader";
import TaskDescription from "./TaskDescription";
import TaskOverviewCard from "./TaskOverviewCard";

import AIInsightsCard from "../../../../shared/CommonPageDetailsComponent/SidebarCard/AIInsightsCard";
import TagGroupCard from "../../../../shared/CommonPageDetailsComponent/SidebarCard/TagGroupCard";
import RecurrenceCard from "../../../../shared/CommonPageDetailsComponent/SidebarCard/RecurrenceCard";

import { ActivityTimeline } from "@/components/shared/CommonPageDetailsComponent/TabsComponent/ActivityTimeline";
import { AiInsightContent } from "@/components/shared/CommonPageDetailsComponent/TabsComponent/AiInsightContent";
import { NotesContent } from "@/components/shared/CommonPageDetailsComponent/TabsComponent/NotesContent";
import { AttachmentsContent } from "@/components/shared/CommonPageDetailsComponent/TabsComponent/AttachmentsContent";

import Source from "@/public/assets/saleque-icons/Source";
import CalendarNew from "@/public/assets/saleque-icons/CalendarNew";
import Activity from "@/public/assets/saleque-icons/Activity";
import Warning from "@/public/assets/saleque-icons/Warning";
import KanbanView from "@/public/assets/saleque-icons/KanbanView";

const TAB_NAMES = ["Overview", "AI Insights", "Notes", "Attachments"];

// Tab <-> URL slug (?tab=ai-insights). Keeps the active tab across refreshes.
const tabToSlug = (tab: string) => tab.toLowerCase().replace(/\s+/g, "-");
const slugToTab = (slug: string | null) =>
  TAB_NAMES.find((t) => tabToSlug(t) === slug) ?? "Overview";

interface TaskDetailsComponentProps {
  task: Task;
  onRefresh?: () => void;
}

const TaskDetailsComponent = ({ task, onRefresh }: TaskDetailsComponentProps) => {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  // Seed from ?tab= so a refresh lands on the same tab.
  const [activeTab, setActiveTab] = useState(() => slugToTab(searchParams.get("tab")));

  const handleTabChange = useCallback(
    (tab: string) => {
      setActiveTab(tab);
      const params = new URLSearchParams(searchParams.toString());
      params.set("tab", tabToSlug(tab));
      router.replace(`${pathname}?${params.toString()}`, { scroll: false });
    },
    [router, pathname, searchParams]
  );
  const [detailsOpen, setDetailsOpen] = useState(false);

  // ── Server-authoritative timer ───────────────────────────────────────────────
  // baseSpent = committed seconds; while running we add live client elapsed (a
  // display hint only — the server recomputes the real total on stop).
  // Rehydrate a timer that was started before this mount (e.g. page refresh):
  // the API reports running_timer_started_at when the caller has a live timer.
  const initialStartedAtMs = task.runningTimerStartedAt
    ? Date.parse(task.runningTimerStartedAt)
    : null;
  const [baseSpent, setBaseSpent] = useState(task.spentSeconds);
  const [running, setRunning] = useState(initialStartedAtMs !== null);
  const [startedAtMs, setStartedAtMs] = useState<number | null>(initialStartedAtMs);
  // `nowMs` is the clock source; only updated inside effects/handlers (never read
  // from Date.now() during render — keeps the component render-pure).
  const [nowMs, setNowMs] = useState(0);

  // Seed the clock shortly after mount via a timer callback (not directly in the
  // effect body) so render stays pure and `isOverdue` can evaluate.
  useEffect(() => {
    const id = setTimeout(() => setNowMs(Date.now()), 0);
    return () => clearTimeout(id);
  }, []);

  useEffect(() => {
    if (!running) return;
    const interval = setInterval(() => setNowMs(Date.now()), 1000);
    return () => clearInterval(interval);
  }, [running]);

  const liveElapsed =
    running && startedAtMs !== null ? Math.max(0, Math.floor((nowMs - startedAtMs) / 1000)) : 0;
  const displaySeconds = baseSpent + liveElapsed;

  const toggleTimer = useCallback(async () => {
    try {
      if (running) {
        const res = await stopTimer(task.id);
        setStartedAtMs(null);
        setRunning(false);
        setBaseSpent(res.totalSpentSeconds);
        toast.success(`Timer stopped — logged ${formatSeconds(res.seconds)}.`);
      } else {
        const res = await startTimer(task.id);
        setStartedAtMs(Date.parse(res.startedAt));
        setNowMs(Date.now());
        setRunning(true);
        if (res.autoStopped.length > 0) {
          toast.info(
            `Stopped a running timer on ${res.autoStopped.length} other task(s) first.`
          );
        }
      }
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Timer action failed.");
    }
  }, [running, task.id]);

  const isCompleted = task.completedAt !== null;

  const handleComplete = useCallback(async () => {
    try {
      await completeTask(task.id, task.updatedAt);
      toast.success("Task marked complete.");
      onRefresh?.();
      window.dispatchEvent(new Event("data-refresh"));
    } catch (err) {
      if (err instanceof TimerRunningError) {
        toast.error("Stop the running timer before completing this task.", { duration: 7000 });
      } else if (err instanceof TaskConflict) {
        toast.error("This task changed elsewhere — refresh and try again.", { duration: 7000 });
      } else {
        toast.error(err instanceof Error ? err.message : "Failed to complete task.");
      }
    }
  }, [task.id, task.updatedAt, onRefresh]);

  const handleSaveEstimate = useCallback(
    async (estimateSeconds: number | null) => {
      try {
        await updateTask(task.id, { estimate_seconds: estimateSeconds }, task.updatedAt);
        toast.success("Estimate updated.");
        onRefresh?.();
      } catch (err) {
        if (err instanceof TaskConflict) {
          toast.error("This task changed elsewhere — refresh and try again.");
        } else {
          toast.error(err instanceof Error ? err.message : "Failed to update estimate.");
        }
        throw err; // keep the inline editor open so the user can retry
      }
    },
    [task.id, task.updatedAt, onRefresh]
  );

  const handleToggleRecurrence = useCallback(
    async (enabled: boolean) => {
      try {
        await updateTask(task.id, { recurrence_enabled: enabled }, task.updatedAt);
        toast.success(
          enabled
            ? "Recurrence resumed — future occurrences will be created again."
            : "Recurrence stopped — no further occurrences will be created."
        );
        onRefresh?.();
      } catch (err) {
        if (err instanceof TaskConflict) {
          toast.error("This task changed elsewhere — refresh and try again.");
        } else {
          toast.error(err instanceof Error ? err.message : "Failed to update recurrence.");
        }
        throw err; // keep the switch reflecting the pre-toggle state on failure
      }
    },
    [task.id, task.updatedAt, onRefresh]
  );

  const handleSaveDescription = useCallback(
    async (newDescription: string) => {
      try {
        await updateTask(task.id, { description: newDescription }, task.updatedAt);
        toast.success("Description saved.");
        onRefresh?.();
      } catch (err) {
        if (err instanceof TaskConflict) {
          toast.error("This task changed elsewhere — refresh and try again.");
        } else {
          toast.error(err instanceof Error ? err.message : "Failed to save description.");
        }
      }
    },
    [task.id, task.updatedAt, onRefresh]
  );

  // ── Sidebar data ─────────────────────────────────────────────────────────────
  const iconProps = { width: 22, height: 22, color: "currentColor" };
  const isOverdue =
    task.dueAt !== null && !isCompleted && nowMs > 0 && new Date(task.dueAt).getTime() < nowMs;
  const overviewData = {
    owner: { name: task.ownerUserId.slice(0, 8) + "…", image: "/assets/avatar.jpeg" },
    source: task.assigneeUserId ? `Assignee ${task.assigneeUserId.slice(0, 8)}…` : "Unassigned",
    createdDate: new Date(task.createdAt).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" }),
    lastActivity: task.lastUpdate,
    closeDate: {
      date: task.dueDisplay || "—",
      status: isCompleted ? "Completed" : isOverdue ? "Overdue" : "On track",
      isOverdue,
    },
    pipeline: "Task Board",
  };
  const overviewIcons = {
    source: <Source {...iconProps} />,
    createdDate: <CalendarNew {...iconProps} />,
    lastActivity: <Activity {...iconProps} />,
    closeDate: <Warning {...iconProps} />,
    pipeline: <KanbanView {...iconProps} />,
  };

  const renderTab = () => {
    switch (activeTab) {
      case "Overview":
        return (
          <div className="flex flex-col gap-10">
            <TaskDescription description={task.description ?? ""} onSave={handleSaveDescription} />
            <ActivityTimeline
              parentKind="task"
              parentId={task.id}
            />
          </div>
        );
      case "AI Insights":
        // SEAM(EPIC-12): AI insights for tasks deferred — stored-only, none yet.
        return <AiInsightContent insights={[]} />;
      case "Notes":
        return <NotesContent parentKind="task" parentId={task.id} />;
      case "Attachments":
        return <AttachmentsContent parentKind="task" parentId={task.id} />;
      default:
        return null;
    }
  };

  return (
    <div className="flex flex-col min-h-screen bg-white dark:bg-[#000000] text-foreground dark:text-white transition-colors duration-300 pb-16">
      <TaskDetailsHeader
        task={task}
        displaySeconds={displaySeconds}
        isRunning={running}
        toggleTimer={toggleTimer}
        formatTime={formatSeconds}
        onComplete={handleComplete}
        isCompleted={isCompleted}
        onSaveEstimate={handleSaveEstimate}
        onRefresh={onRefresh}
      />

      <DetailsTabs
        tabs={TAB_NAMES}
        activeTab={activeTab}
        onTabChange={handleTabChange}
        rightSlot={
          <button
            type="button"
            onClick={() => setDetailsOpen(true)}
            aria-label="Open task details"
            className="flex items-center justify-center p-2.5 rounded-xl border border-border/50 dark:border-white/20 text-muted-foreground hover:text-foreground dark:hover:text-white hover:bg-muted dark:hover:bg-white/5 transition-all active:scale-95"
          >
            <PanelRightOpen className="w-4 h-4" />
          </button>
        }
      />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 px-8 mt-10 items-start">
        <div className="lg:col-span-7 min-w-0 flex flex-col h-full">{renderTab()}</div>

        <DetailsSidebar
          className="lg:col-span-5 max-w-none"
          sheetTitle="Task Details"
          open={detailsOpen}
          onOpenChange={setDetailsOpen}
        >
          <TaskOverviewCard data={overviewData} icons={overviewIcons} />
          {task.recurringRule && (
            <RecurrenceCard
              rule={task.recurringRule}
              enabled={task.recurrenceEnabled}
              spawnOn={task.recurrenceSpawnOn}
              onToggle={handleToggleRecurrence}
            />
          )}
          <AIInsightsCard insights={[]} />
          <TagGroupCard title="Tags" tags={task.tags} />
        </DetailsSidebar>
      </div>
    </div>
  );
};

export default TaskDetailsComponent;
