"use client";

import React, { useState, useCallback } from "react";
import Link from "next/link";
import { toast } from "sonner";
import type { Deal } from "@/lib/deal/types";
import { DealConflict } from "@/lib/deal/types";
import { updateDeal } from "@/lib/deal/api";
import { tdBase } from "@/components/shared/CommonPageComponent/TableComponent";
import { InitialsAvatar } from "@/components/shared/InitialsAvatar";
import { cn } from "@/lib/utils";
import Email from "@/public/assets/saleque-icons/Email";
import Call from "@/public/assets/saleque-icons/Call";
import DotsThreeVertical from "@/public/assets/saleque-icons/DotsThreeVertical";
import type { PipelineStatus } from "@/lib/pipeline/types";

// ─── helpers ──────────────────────────────────────────────────────────────────

/** Terminal stage names as tracked by the backend (win=true || is_terminal=true) */
const TERMINAL_STAGE_NAMES = new Set(["Closed Won", "Closed Lost"]);

function isTerminalStage(stageName: string, stages: PipelineStatus[]): boolean {
  const found = stages.find((s) => s.name === stageName);
  if (found) return !!(found.isTerminal || found.win);
  return TERMINAL_STAGE_NAMES.has(stageName);
}

function isOverdue(deal: Deal, currentStageName: string, stages: PipelineStatus[]): boolean {
  if (!deal.closeDate) return false;
  if (isTerminalStage(currentStageName, stages)) return false;
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const close = new Date(deal.closeDate);
  return close < today;
}

function formatCloseDate(dateStr: string | null): string {
  if (!dateStr) return "—";
  return new Date(dateStr).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

function formatAmount(amount: number, currency: string): string {
  try {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency,
      maximumFractionDigits: 0,
    }).format(amount);
  } catch {
    return `$${amount.toLocaleString()}`;
  }
}

const PRIORITY_COLORS: Record<string, string> = {
  high: "text-[#FF5E15] bg-[#FF5E15]/10",
  medium: "text-blue-500 bg-blue-500/10",
  low: "text-muted-foreground bg-muted/10",
};

function getPriorityColor(priority: string): string {
  return PRIORITY_COLORS[priority.toLowerCase()] ?? "text-muted-foreground bg-muted/10";
}

function getStageBadgeStyle(color: string | null | undefined): React.CSSProperties {
  const c = color ?? "#3B82F6";
  return { color: c, backgroundColor: `${c}1a` };
}

// ─── Stage dropdown within each row ──────────────────────────────────────────

interface StageDropdownProps {
  deal: Deal;
  stages: PipelineStatus[];
  onStageChange: (dealId: string, newStageId: string, prevStageId: string) => Promise<void>;
}

const StageDropdown = ({ deal, stages, onStageChange }: StageDropdownProps) => {
  const [open, setOpen] = useState(false);
  const [pending, setPending] = useState(false);

  const current = stages.find((s) => s.id === deal.stageId);
  const color = current?.color ?? "#3B82F6";

  const handleSelect = useCallback(
    async (stageId: string) => {
      if (stageId === deal.stageId || pending) return;
      setOpen(false);
      setPending(true);
      try {
        await onStageChange(deal.id, stageId, deal.stageId);
      } finally {
        setPending(false);
      }
    },
    [deal.id, deal.stageId, onStageChange, pending]
  );

  return (
    <div className="relative inline-block">
      <button
        onClick={() => setOpen((o) => !o)}
        disabled={pending || stages.length === 0}
        aria-label="Change stage"
        className={cn(
          "text-[10px] font-bold px-2.5 py-1 rounded inline-flex items-center gap-1 transition-opacity",
          pending && "opacity-50 cursor-not-allowed"
        )}
        style={getStageBadgeStyle(color)}
      >
        {current?.name ?? "Unknown"}
        {stages.length > 0 && (
          <svg width="8" height="8" viewBox="0 0 8 8" fill="currentColor" aria-hidden>
            <path d="M1 2.5L4 5.5L7 2.5" stroke="currentColor" strokeWidth="1.2" fill="none" strokeLinecap="round" />
          </svg>
        )}
      </button>

      {open && (
        <>
          {/* Backdrop to close on outside click */}
          <div
            className="fixed inset-0 z-40"
            aria-hidden
            onClick={() => setOpen(false)}
          />
          <div className="absolute left-0 top-full mt-1 z-50 min-w-[160px] rounded-xl border border-border/50 dark:border-white/10 bg-white dark:bg-[#121212] shadow-xl overflow-hidden">
            {stages.map((s) => (
              <button
                key={s.id}
                onClick={() => handleSelect(s.id)}
                className={cn(
                  "w-full flex items-center justify-between px-3 py-2 text-xs transition-colors hover:bg-muted/50 dark:hover:bg-white/5",
                  s.id === deal.stageId && "font-bold bg-muted/30 dark:bg-white/5"
                )}
              >
                <span
                  className="font-semibold"
                  style={{ color: s.color ?? "#3B82F6" }}
                >
                  {s.name}
                </span>
                {s.id === deal.stageId && (
                  <svg width="12" height="12" viewBox="0 0 12 12" fill="currentColor" className="text-primary shrink-0" aria-hidden>
                    <path d="M2 6l3 3 5-5" stroke="currentColor" strokeWidth="1.5" fill="none" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                )}
              </button>
            ))}
          </div>
        </>
      )}
    </div>
  );
};

// ─── Main row ─────────────────────────────────────────────────────────────────

export interface DealsTableRowProps {
  item: Deal;
  /** All stages for the deal's pipeline — passed from the parent so we don't
   *  fetch per-row. Empty array while pipelines are loading. */
  stages: PipelineStatus[];
  /** Called when the user selects a new stage via the inline dropdown.
   *  The parent owns the optimistic update + rollback logic. */
  onStageChange: (dealId: string, newStageId: string, prevStageId: string) => Promise<void>;
}

const DealsTableRowInner = ({ item, stages, onStageChange }: DealsTableRowProps) => {
  const currentStageName = stages.find((s) => s.id === item.stageId)?.name ?? "";
  const overdue = isOverdue(item, currentStageName, stages);

  return (
    <tr className="hover:bg-muted/5 dark:hover:bg-white/2 transition-colors group">
      {/* Deal Name + contact sub-line */}
      <td className={cn(tdBase, "min-w-[200px]")}>
        <div className="flex items-center gap-2">
          <InitialsAvatar name={item.name} className="w-9 h-9 text-sm shrink-0" />
          <div className="min-w-0">
            <Link
              href={`/deal/${item.id}`}
              className="text-sm font-bold text-foreground dark:text-white hover:text-blue-500 transition-colors line-clamp-1"
            >
              {item.name}
            </Link>
            {item.contactName && (
              <div className="text-[10px] text-muted-foreground font-medium line-clamp-1">
                {item.contactName}
                {item.contactEmail ? ` · ${item.contactEmail}` : ""}
              </div>
            )}
          </div>
        </div>
      </td>

      {/* Account */}
      <td className={cn(tdBase)}>
        <span className="text-sm font-semibold text-foreground dark:text-white">
          {item.accountId ? (
            <Link
              href={`/account/${item.accountId}`}
              className="hover:text-blue-500 transition-colors"
            >
              {/* accountId is shown until an account name enrichment step is added */}
              {item.accountId.slice(0, 8)}…
            </Link>
          ) : (
            <span className="text-muted-foreground">—</span>
          )}
        </span>
      </td>

      {/* Amount */}
      <td className={cn(tdBase)}>
        <span className="text-sm font-bold text-foreground dark:text-white">
          {formatAmount(item.amount, item.currency)}
        </span>
      </td>

      {/* Stage — inline dropdown */}
      <td className={cn(tdBase, "text-center")}>
        <StageDropdown deal={item} stages={stages} onStageChange={onStageChange} />
      </td>

      {/* Priority */}
      <td className={cn(tdBase, "text-center")}>
        <span className={cn("text-[10px] font-bold px-2.5 py-1 rounded inline-block capitalize", getPriorityColor(item.priority))}>
          {item.priority}
        </span>
      </td>

      {/* Owner */}
      <td className={cn(tdBase, "text-center")}>
        <span className="text-xs text-muted-foreground dark:text-white/60 font-medium">
          {item.ownerUserId ? item.ownerUserId.slice(0, 8) + "…" : "—"}
        </span>
      </td>

      {/* Close Date */}
      <td className={cn(tdBase, "text-center whitespace-nowrap")}>
        <div className="flex items-center justify-center gap-1">
          {overdue && (
            <span
              title="Overdue"
              className="inline-flex items-center justify-center w-4 h-4 rounded-full bg-rose-500/10 text-rose-500 shrink-0"
              aria-label="Overdue"
            >
              <svg width="10" height="10" viewBox="0 0 10 10" fill="currentColor" aria-hidden>
                <path d="M5 1a4 4 0 100 8A4 4 0 005 1zm0 2a.5.5 0 01.5.5V5a.5.5 0 01-1 0V3.5A.5.5 0 015 3zm0 4a.6.6 0 110-1.2A.6.6 0 015 7z" />
              </svg>
            </span>
          )}
          <span className={cn("text-sm font-medium", overdue ? "text-rose-500 font-semibold" : "text-muted-foreground dark:text-white")}>
            {formatCloseDate(item.closeDate)}
          </span>
        </div>
      </td>

      {/* Last Update */}
      <td className={cn(tdBase, "text-center")}>
        <span className="text-sm font-medium text-muted-foreground dark:text-white">
          {item.lastUpdate || "—"}
        </span>
      </td>

      {/* Actions */}
      <td className={cn(tdBase, "text-center")}>
        <div className="flex items-center justify-center gap-2">
          {item.contactEmail && (
            <a
              href={`mailto:${item.contactEmail}`}
              className="p-1.5 text-muted-foreground dark:text-white hover:text-blue-500 dark:hover:text-blue-400 hover:bg-blue-500/10 rounded-md transition-all"
              aria-label="Email contact"
            >
              <Email width={18} height={18} color="currentColor" />
            </a>
          )}
          {!item.contactEmail && (
            <button
              disabled
              className="p-1.5 text-muted-foreground/30 cursor-not-allowed rounded-md"
              aria-label="No email"
            >
              <Email width={18} height={18} color="currentColor" />
            </button>
          )}
          <button className="p-1.5 text-muted-foreground dark:text-white hover:text-emerald-500 dark:hover:text-emerald-400 hover:bg-emerald-500/10 rounded-md transition-all">
            <Call width={18} height={18} color="currentColor" />
          </button>
          <button className="p-1.5 text-foreground/50 dark:text-white/60 hover:text-foreground dark:hover:text-white hover:bg-muted dark:hover:bg-white/10 rounded-md transition-all">
            <DotsThreeVertical width={18} height={18} color="currentColor" />
          </button>
        </div>
      </td>
    </tr>
  );
};

export const DealsTableRow = React.memo(DealsTableRowInner);

// ─── Standalone stage-change handler factory ──────────────────────────────────
// Exported so other tabs can use it without duplicating the logic.
//
// `updatedAtRef` mirrors the pattern in DealsKanbanBoard.tsx — a Map keyed by
// deal id that stores the latest known `updatedAt` ISO string (== the ETag).
// The ref is seeded from the deals array and updated after each successful save
// so that a second inline edit on the same deal sends the correct If-Match.

export function makeStageChangeHandler(
  setDeals: React.Dispatch<React.SetStateAction<Deal[]>>,
  updatedAtRef: React.MutableRefObject<Map<string, string>>
) {
  return async function handleStageChange(
    dealId: string,
    newStageId: string,
    prevStageId: string
  ): Promise<void> {
    // Optimistic update
    setDeals((prev) =>
      prev.map((d) => (d.id === dealId ? { ...d, stageId: newStageId } : d))
    );

    // Thread the stored updatedAt as the If-Match header (lost-update protection).
    const ifMatch = updatedAtRef.current.get(dealId);

    try {
      const updated = await updateDeal(dealId, { stage_id: newStageId }, ifMatch);
      // Persist the new updatedAt so a subsequent edit on the same deal sends
      // the correct ETag (mirrors DealsKanbanBoard.tsx updatedAtRef pattern).
      updatedAtRef.current.set(dealId, updated.updatedAt);
      // Merge the server response back so local state stays in sync.
      setDeals((prev) =>
        prev.map((d) => (d.id === dealId ? updated : d))
      );
    } catch (err) {
      // Roll back optimistic update
      setDeals((prev) =>
        prev.map((d) => (d.id === dealId ? { ...d, stageId: prevStageId } : d))
      );
      if (err instanceof DealConflict) {
        toast.error(
          "Stage change conflict: another user changed this deal. The previous stage has been restored. Refresh to see the latest state.",
          { duration: 6000 }
        );
      } else {
        toast.error(err instanceof Error ? err.message : "Failed to update stage");
      }
    }
  };
}
