"use client";

import React from "react";
import Link from "next/link";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import { Skeleton } from "@/components/ui/skeleton";
import { useAsyncData } from "@/hooks/useAsyncData";
import { getGetStartedState } from "@/lib/get-started/api";
import type { Milestone } from "@/lib/get-started/types";
import Sparkle from "@/public/assets/saleque-icons/Sparkle";

// ── Route map for actionable milestones ────────────────────────────────────────
const MILESTONE_ROUTES: Record<string, string> = {
  create_lead: "/leads/list",
  advance_deal: "/deals/grid",
  invite_teammate: "/settings/members",
  connect_inbox: "/mail/inbox",
};

// ── Skeleton ───────────────────────────────────────────────────────────────────
function PageSkeleton() {
  return (
    <div className="max-w-2xl mx-auto space-y-6 animate-pulse">
      {/* Progress area */}
      <div className="bg-[#f9fafb] dark:bg-[#1c1c1b] border border-border/50 dark:border-none rounded-xl p-6 space-y-4">
        <Skeleton className="h-5 w-40" />
        <Skeleton className="h-3 w-full rounded-full" />
        <Skeleton className="h-4 w-24" />
      </div>
      {/* Milestone rows */}
      {Array.from({ length: 5 }).map((_, i) => (
        <div
          key={i}
          className="bg-[#f9fafb] dark:bg-[#1c1c1b] border border-border/50 dark:border-none rounded-xl p-5 flex items-start gap-4"
        >
          <Skeleton className="w-6 h-6 rounded-full shrink-0 mt-0.5" />
          <div className="flex-1 space-y-2">
            <Skeleton className="h-4 w-48" />
            <Skeleton className="h-3 w-64" />
          </div>
        </div>
      ))}
    </div>
  );
}

// ── Check circle icons ─────────────────────────────────────────────────────────
function CheckCircle({ soft }: { soft?: boolean }) {
  return (
    <div
      className={cn(
        "w-6 h-6 rounded-full border-2 flex items-center justify-center shrink-0 mt-0.5",
        soft
          ? "border-muted-foreground/40 bg-muted/30"
          : "border-green-500 bg-green-500"
      )}
    >
      <svg
        width="12"
        height="12"
        viewBox="0 0 12 12"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <path
          d="M2 6L5 9L10 3"
          stroke={soft ? "#94a3b8" : "#ffffff"}
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    </div>
  );
}

function EmptyCircle() {
  return (
    <div className="w-6 h-6 rounded-full border-2 border-border shrink-0 mt-0.5" />
  );
}

// ── Single milestone row ───────────────────────────────────────────────────────
function MilestoneRow({ milestone }: { milestone: Milestone }) {
  const route = MILESTONE_ROUTES[milestone.key];
  const isLinkable = !!route && !milestone.completed;

  const content = (
    <div
      className={cn(
        "flex items-start gap-4 rounded-xl border border-border/50 p-5 transition-colors",
        "bg-[#f9fafb] dark:bg-[#1c1c1b] dark:border-none",
        milestone.completed && "opacity-70",
        isLinkable && "hover:bg-[#f4f4f5] dark:hover:bg-[#1c1c1b]/80 cursor-pointer"
      )}
    >
      {/* Check indicator */}
      {milestone.completed ? (
        <CheckCircle soft={milestone.soft} />
      ) : (
        <EmptyCircle />
      )}

      {/* Text */}
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 flex-wrap">
          <span
            className={cn(
              "text-sm font-medium",
              milestone.completed
                ? "text-muted-foreground line-through"
                : "text-foreground"
            )}
          >
            {milestone.title}
          </span>
          {milestone.soft && (
            <span className="text-[10px] font-medium px-2 py-0.5 rounded-full bg-muted text-muted-foreground border border-border/50 leading-none">
              Coming soon
            </span>
          )}
        </div>
        <p className="text-xs text-muted-foreground mt-1 leading-relaxed">
          {milestone.description}
        </p>
      </div>

      {/* Arrow for incomplete + linkable */}
      {isLinkable && (
        <svg
          width="16"
          height="16"
          viewBox="0 0 16 16"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="shrink-0 self-center text-muted-foreground"
        >
          <path
            d="M6 3L11 8L6 13"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      )}
    </div>
  );

  if (isLinkable) {
    return <Link href={route}>{content}</Link>;
  }
  return content;
}

// ── Progress bar ───────────────────────────────────────────────────────────────
function ProgressBar({ percent }: { percent: number }) {
  const clamped = Math.min(100, Math.max(0, percent));
  return (
    <div className="h-2.5 w-full rounded-full bg-muted overflow-hidden">
      <div
        className={cn(
          "h-full rounded-full transition-all duration-500",
          clamped === 100 ? "bg-green-500" : "bg-primary"
        )}
        style={{ width: `${clamped}%` }}
      />
    </div>
  );
}

// ── Page ───────────────────────────────────────────────────────────────────────
export default function GetStartedPage() {
  const { data, loading } = useAsyncData(
    () => getGetStartedState(),
    "get-started",
    (err) =>
      toast.error(
        err instanceof Error ? err.message : "Failed to load checklist"
      )
  );

  return (
    <div className="h-full flex flex-col overflow-hidden p-4 lg:p-6">
      {/* Page header */}
      <div className="flex items-center gap-3 mb-8 shrink-0">
        <div className="p-2 bg-primary/10 rounded-lg">
          <Sparkle className="w-5 h-5 text-primary" />
        </div>
        <div>
          <h1 className="text-lg font-bold text-foreground">Get Started</h1>
          <p className="text-sm text-muted-foreground">
            Complete these steps to get the most out of Saleque.
          </p>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto scrollbar-thin pr-1">
        {loading ? (
          <PageSkeleton />
        ) : !data ? (
          <div className="flex flex-col items-center justify-center py-20 text-muted-foreground text-sm">
            <p>Could not load checklist. Please refresh.</p>
          </div>
        ) : (
          <div className="max-w-2xl mx-auto space-y-3">
            {/* Progress card */}
            <div className="bg-[#f9fafb] dark:bg-[#1c1c1b] border border-border/50 dark:border-none rounded-xl p-6 mb-6 space-y-3">
              {data.percent === 100 ? (
                <div className="flex items-center gap-2">
                  <span className="text-base font-semibold text-green-600 dark:text-green-400">
                    All done — you are all set!
                  </span>
                </div>
              ) : (
                <p className="text-sm font-medium text-foreground">
                  {data.completedCount} of {data.total} completed
                </p>
              )}
              <ProgressBar percent={data.percent} />
              <p className="text-xs text-muted-foreground">
                {data.percent}% complete
              </p>
            </div>

            {/* Milestone rows */}
            {data.milestones.map((m) => (
              <MilestoneRow key={m.key} milestone={m} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
