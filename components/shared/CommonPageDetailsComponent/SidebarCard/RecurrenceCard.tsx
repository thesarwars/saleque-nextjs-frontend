"use client";

import React, { useState } from "react";
import CaretDown from "@/public/assets/saleque-icons/Dropdown";
import { Switch } from "@/components/ui/switch";
import { cn } from "@/lib/utils";
import {
  parseRrule,
  recurrencePresetLabel,
  RECURRENCE_SPAWN_ON_LABELS,
  type RecurrenceSpawnOn,
} from "@/lib/task/recurrence";

interface RecurrenceCardProps {
  /** The task's stored `recurring_rule`. Caller only renders this card when non-null. */
  rule: string;
  enabled: boolean;
  spawnOn: RecurrenceSpawnOn;
  /** PATCHes `recurrence_enabled` on the task — the STORY-073 "off switch". */
  onToggle: (enabled: boolean) => void | Promise<void>;
}

/**
 * Sidebar card for a recurring task's detail view (EPIC-19 / STORY-073).
 *
 * Shows the resolved repeat pattern (preset label, or the raw RRULE for a
 * custom rule) plus a switch that PATCHes `recurrence_enabled` — the
 * user-facing "off switch" that stops further spawns without discarding the
 * series' RRULE (toggling back on resumes it).
 */
const RecurrenceCard = ({ rule, enabled, spawnOn, onToggle }: RecurrenceCardProps) => {
  const [isOpen, setIsOpen] = useState(true);
  const [saving, setSaving] = useState(false);
  const { preset, customRule } = parseRrule(rule);

  const handleChange = async (next: boolean) => {
    setSaving(true);
    try {
      await onToggle(next);
    } catch {
      // Caller (onToggle) is responsible for surfacing the error (toast); the
      // switch itself reverts automatically since `checked` is driven by the
      // task's own `recurrenceEnabled` prop, not local state.
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="flex flex-col w-full">
      <div
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center gap-2 group cursor-pointer w-fit mb-6 select-none"
      >
        <h3 className="text-base font-bold text-foreground dark:text-white tracking-tight group-hover:text-blue-500 transition-colors uppercase opacity-70">
          Repeat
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
          <div className="bg-white dark:bg-[#111111] border border-border/50 dark:border-white/5 rounded-2xl p-5 shadow-sm flex flex-col gap-4">
            <div>
              <p className="text-xs font-bold text-foreground dark:text-white">
                {recurrencePresetLabel(preset)}
              </p>
              {preset === "custom" && (
                <p className="text-[11px] text-muted-foreground font-mono mt-1 break-all">
                  {customRule}
                </p>
              )}
              <p className="text-[11px] text-muted-foreground mt-1.5">
                Next occurrence created {RECURRENCE_SPAWN_ON_LABELS[spawnOn].toLowerCase()}.
              </p>
            </div>

            <div className="flex items-center justify-between pt-3 border-t border-border/50 dark:border-white/5">
              <span className="text-xs font-semibold text-foreground dark:text-white">
                {enabled ? "Series active" : "Series paused"}
              </span>
              <Switch
                checked={enabled}
                onCheckedChange={(v) => void handleChange(v)}
                disabled={saving}
                aria-label={enabled ? "Turn off recurrence" : "Turn on recurrence"}
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default RecurrenceCard;
