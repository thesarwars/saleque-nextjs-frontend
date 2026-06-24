"use client";

import React, { useState } from "react";
import CaretDown from "@/public/assets/saleque-icons/Dropdown";
import { cn } from "@/lib/utils";
import type { AiInsightApi } from "@/lib/deal/types";

// ─── Threshold logic (centralised per STORY-030) ─────────────────────────────

/** Returns a Tailwind bg-* class based on 0–100 value thresholds. */
export function healthBarColor(value: number): string {
  if (value >= 75) return "bg-emerald-500";
  if (value >= 40) return "bg-amber-500";
  return "bg-red-500";
}

// ─── Derived metric helpers ───────────────────────────────────────────────────

interface DerivedMetric {
  id: string;
  label: string;
  value: number;
  color: string;
  statusText: string;
}

/**
 * Extracts up to 3 health metrics from the stored ai_insights array.
 * ai_insights entries that have numeric `value` field and a `label` field
 * are treated as health metrics. Falls back to an empty array if none found.
 */
function deriveMetrics(aiInsights: AiInsightApi[]): DerivedMetric[] {
  const candidates = aiInsights.filter(
    (ins) =>
      typeof (ins as Record<string, unknown>)["label"] === "string" &&
      typeof (ins as Record<string, unknown>)["value"] === "number"
  );

  return candidates.slice(0, 3).map((ins, idx) => {
    const raw = ins as Record<string, unknown>;
    const value = raw["value"] as number;
    const color = healthBarColor(value);
    const statusText =
      typeof raw["status_text"] === "string"
        ? (raw["status_text"] as string)
        : value >= 75
        ? "Healthy"
        : value >= 40
        ? "Moderate"
        : "At Risk";

    return {
      id: ins.id ?? String(idx),
      label: raw["label"] as string,
      value,
      color,
      statusText,
    };
  });
}

// ─── MetricBar sub-component ──────────────────────────────────────────────────

interface MetricBarProps {
  metric: DerivedMetric;
}

const MetricBar = ({ metric }: MetricBarProps) => {
  const [barWidth, setBarWidth] = useState(0);

  React.useEffect(() => {
    const t = setTimeout(() => setBarWidth(metric.value), 100);
    return () => clearTimeout(t);
  }, [metric.value]);

  return (
    <div className="flex flex-col gap-3 group transition-transform hover:translate-x-1">
      <div className="flex items-center justify-between">
        <span className="text-xs font-bold text-foreground dark:text-white tracking-tight">
          {metric.label}
        </span>
        <span className={cn("text-xs font-bold", metric.color.replace("bg-", "text-"))}>
          {metric.statusText} · {metric.value}%
        </span>
      </div>
      <div className="relative h-1.5 w-full rounded-full overflow-hidden">
        <div className={cn("absolute inset-0 opacity-20", metric.color)} />
        <div
          className={cn(
            "absolute inset-0 h-full rounded-full transition-all duration-1000 ease-out",
            metric.color
          )}
          style={{ width: `${barWidth}%` }}
        />
      </div>
    </div>
  );
};

// ─── DealHealthCard ───────────────────────────────────────────────────────────

interface DealHealthCardProps {
  aiInsights: AiInsightApi[];
}

const DealHealthCard = ({ aiInsights }: DealHealthCardProps) => {
  const [isOpen, setIsOpen] = useState(true);
  const metrics = deriveMetrics(aiInsights);

  return (
    <div className="flex flex-col w-full">
      <div
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center gap-2 group cursor-pointer w-fit mb-6 select-none"
      >
        <h3 className="text-base font-bold text-foreground dark:text-white tracking-tight group-hover:text-blue-500 transition-colors">
          Deal Health
        </h3>
        <CaretDown
          width={18}
          height={18}
          color="currentColor"
          className={cn(
            "opacity-40 group-hover:opacity-100 transition-all duration-300",
            !isOpen && "-rotate-90"
          )}
        />
      </div>

      <div
        className={cn(
          "grid transition-all duration-300 ease-in-out",
          isOpen ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"
        )}
      >
        <div className="overflow-hidden">
          <div className="bg-white dark:bg-[#111111] border border-border/50 dark:border-white/5 rounded-2xl p-6 shadow-sm flex flex-col gap-8">
            {metrics.length > 0 ? (
              metrics.map((metric) => <MetricBar key={metric.id} metric={metric} />)
            ) : (
              <div className="py-10 text-center text-muted-foreground italic text-sm">
                No deal health data available yet.
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default React.memo(DealHealthCard);
