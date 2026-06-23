"use client";

import React, { useRef, useEffect, useState } from "react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import ArrowDown from "@/public/assets/saleque-icons/ArrowDown";
import type { AnalyticsRange } from "@/lib/analytics/types";
import { RANGE_LABELS } from "@/lib/analytics/kpiHelpers";

export type UiRange = AnalyticsRange | "today";

interface DateRangePickerProps {
  activeRange: UiRange;
  customFrom: string;
  customTo: string;
  onRangeChange: (range: UiRange) => void;
  onCustomDatesChange: (from: string, to: string) => void;
}

/**
 * Dropdown preset picker that covers: Today / 7d / 30d / 90d / ytd / year / custom.
 * When "Custom" is selected, inline date inputs are shown.
 */
export function DateRangePicker({
  activeRange,
  customFrom,
  customTo,
  onRangeChange,
  onCustomDatesChange,
}: DateRangePickerProps) {
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  // Close on outside click
  useEffect(() => {
    function handleOutside(e: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    }
    if (open) document.addEventListener("mousedown", handleOutside);
    return () => document.removeEventListener("mousedown", handleOutside);
  }, [open]);

  const activeLabel =
    RANGE_LABELS.find((r) => r.value === activeRange)?.label ?? "Custom";

  function handlePreset(value: UiRange) {
    onRangeChange(value);
    if (value !== "custom") {
      setOpen(false);
    }
  }

  return (
    <div ref={containerRef} className="relative">
      <Button
        variant="outline"
        className="h-10 px-4 rounded-lg gap-2 font-medium dark:bg-[#10100f] dark:border-border/50"
        onClick={() => setOpen((p) => !p)}
      >
        {activeLabel}
        <ArrowDown className="w-4 h-4 text-muted-foreground" />
      </Button>

      {open && (
        <div className="absolute right-0 mt-2 w-52 z-50 bg-popover border border-border rounded-xl shadow-lg overflow-hidden">
          <div className="py-1">
            {RANGE_LABELS.map(({ label, value }) => (
              <button
                key={value}
                onClick={() => handlePreset(value as UiRange)}
                className={cn(
                  "w-full text-left px-4 py-2 text-sm hover:bg-muted/60 transition-colors",
                  activeRange === value
                    ? "font-semibold text-foreground bg-muted/40"
                    : "text-muted-foreground"
                )}
              >
                {label}
              </button>
            ))}
          </div>

          {/* Custom date inputs (shown inside dropdown when custom is active) */}
          {activeRange === "custom" && (
            <div className="px-4 pb-4 pt-2 border-t border-border space-y-2">
              <div className="space-y-1">
                <label className="text-xs text-muted-foreground font-medium">From</label>
                <input
                  type="date"
                  value={customFrom}
                  max={customTo || undefined}
                  onChange={(e) => onCustomDatesChange(e.target.value, customTo)}
                  className="w-full h-8 px-2 text-sm border border-border rounded-md bg-background text-foreground focus:outline-none focus:ring-1 focus:ring-ring"
                />
              </div>
              <div className="space-y-1">
                <label className="text-xs text-muted-foreground font-medium">To</label>
                <input
                  type="date"
                  value={customTo}
                  min={customFrom || undefined}
                  onChange={(e) => onCustomDatesChange(customFrom, e.target.value)}
                  className="w-full h-8 px-2 text-sm border border-border rounded-md bg-background text-foreground focus:outline-none focus:ring-1 focus:ring-ring"
                />
              </div>
              <Button
                size="sm"
                className="w-full h-8 text-xs"
                onClick={() => setOpen(false)}
                disabled={!customFrom || !customTo}
              >
                Apply
              </Button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
