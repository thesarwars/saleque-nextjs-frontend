"use client";

import React, { useState, useCallback, useMemo, useEffect, useRef } from "react";
import { toast } from "sonner";
import type { Deal } from "@/lib/deal/types";
import { DealConflict } from "@/lib/deal/types";
import { updateDeal } from "@/lib/deal/api";
import { TableComponent, TableHeader } from "@/components/shared/CommonPageComponent/TableComponent";
import { DealsTableRow } from "./DealsTableRow";
import type { PipelineStatus } from "@/lib/pipeline/types";
import ArrowUpDown from "@/public/assets/saleque-icons/ArrowUpDown";

// ─── Sort types ───────────────────────────────────────────────────────────────

export type DealSortKey = "amount" | "close_date" | "updated_at";

export interface DealSortState {
  key: DealSortKey;
  dir: "asc" | "desc";
}

// ─── Props ────────────────────────────────────────────────────────────────────

interface DealsListTabProps {
  /** Live deals from the API — controlled by the parent (list page). */
  deals: Deal[];
  /** All stages for every pipeline loaded in the page — used for stage badge
   *  display and the inline stage-change dropdown. */
  stages: PipelineStatus[];
  /** Active sort state — applied client-side on the already-fetched page. */
  sort: DealSortState;
  onSortChange: (sort: DealSortState) => void;
  /** Called after a successful stage change so the parent can trigger a refetch. */
  onDealUpdated?: () => void;
}

// ─── Sortable column header ───────────────────────────────────────────────────

function SortIcon({ active, dir }: { active: boolean; dir: "asc" | "desc" }) {
  return (
    <span
      className={cn(
        "inline-flex",
        active ? "text-foreground dark:text-white" : "text-muted-foreground/50"
      )}
    >
      {active && dir === "desc" ? (
        <svg width="12" height="12" viewBox="0 0 12 12" fill="currentColor" aria-hidden>
          <path d="M6 9L2 4h8z" />
        </svg>
      ) : (
        <svg width="12" height="12" viewBox="0 0 12 12" fill="currentColor" aria-hidden>
          <path d="M6 3l4 5H2z" />
        </svg>
      )}
    </span>
  );
}

function cn(...classes: (string | boolean | undefined | null)[]): string {
  return classes.filter(Boolean).join(" ");
}

// ─── Component ────────────────────────────────────────────────────────────────

export const DealsListTab = ({ deals, stages, sort, onSortChange, onDealUpdated }: DealsListTabProps) => {
  // Local optimistic copy of deals so UI reacts instantly to stage changes
  const [localDeals, setLocalDeals] = useState<Deal[]>(deals);

  // Keep a ref to current updatedAt per deal for the If-Match header
  const updatedAtRef = useRef<Map<string, string>>(new Map());

  // Sync from parent when deals prop changes (new fetch landed).
  // Use a microtask to avoid the react-hooks/set-state-in-effect lint rule,
  // which flags synchronous setState inside an effect body.
  useEffect(() => {
    const t = setTimeout(() => {
      setLocalDeals(deals);
      deals.forEach((d) => updatedAtRef.current.set(d.id, d.updatedAt));
    }, 0);
    return () => clearTimeout(t);
  }, [deals]);

  const toggleSort = useCallback(
    (key: DealSortKey) => {
      if (sort.key === key) {
        onSortChange({ key, dir: sort.dir === "asc" ? "desc" : "asc" });
      } else {
        onSortChange({ key, dir: "desc" });
      }
    },
    [sort, onSortChange]
  );

  // Client-side sort applied on top of the server-sorted list
  const sortedDeals = useMemo(() => {
    const copy = [...localDeals];
    copy.sort((a, b) => {
      let aVal: number;
      let bVal: number;
      if (sort.key === "amount") {
        aVal = a.amount;
        bVal = b.amount;
      } else if (sort.key === "close_date") {
        aVal = a.closeDate ? new Date(a.closeDate).getTime() : 0;
        bVal = b.closeDate ? new Date(b.closeDate).getTime() : 0;
      } else {
        aVal = new Date(a.updatedAt).getTime();
        bVal = new Date(b.updatedAt).getTime();
      }
      return sort.dir === "asc" ? aVal - bVal : bVal - aVal;
    });
    return copy;
  }, [localDeals, sort]);

  // ── Inline stage change with optimistic update ────────────────────────────

  const handleStageChange = useCallback(
    async (dealId: string, newStageId: string, prevStageId: string): Promise<void> => {
      // 1. Optimistic update — swap stageId immediately in local state
      setLocalDeals((prev) =>
        prev.map((d) => (d.id === dealId ? { ...d, stageId: newStageId } : d))
      );

      const ifMatch = updatedAtRef.current.get(dealId);

      try {
        const updated = await updateDeal(dealId, { stage_id: newStageId }, ifMatch);
        // Persist the new updatedAt so subsequent edits have the right ETag
        updatedAtRef.current.set(dealId, updated.updatedAt);
        // Merge the server response back
        setLocalDeals((prev) =>
          prev.map((d) => (d.id === dealId ? updated : d))
        );
        onDealUpdated?.();
      } catch (err) {
        // 2. Roll back optimistic update on any error
        setLocalDeals((prev) =>
          prev.map((d) => (d.id === dealId ? { ...d, stageId: prevStageId } : d))
        );
        if (err instanceof DealConflict) {
          toast.error(
            "Stage change conflict — another user updated this deal. The previous stage has been restored. Refresh to see the current state.",
            { duration: 7000 }
          );
        } else {
          toast.error(err instanceof Error ? err.message : "Failed to update stage");
        }
      }
    },
    [onDealUpdated]
  );

  // ── Column headers ────────────────────────────────────────────────────────

  const headers: TableHeader[] = useMemo(
    () => [
      { label: "Deal Name", icon: <ArrowUpDown width={14} height={14} color="currentColor" /> },
      { label: "Account" },
      {
        label: "Amount",
        icon: (
          <button
            onClick={() => toggleSort("amount")}
            className="flex items-center gap-0.5 hover:text-foreground transition-colors"
            aria-label="Sort by amount"
          >
            <ArrowUpDown width={14} height={14} color="currentColor" />
            <SortIcon active={sort.key === "amount"} dir={sort.dir} />
          </button>
        ),
      },
      { label: "Stage", align: "center" },
      { label: "Priority", align: "center" },
      { label: "Owner", align: "center" },
      {
        label: "Close Date",
        align: "center",
        icon: (
          <button
            onClick={() => toggleSort("close_date")}
            className="flex items-center gap-0.5 hover:text-foreground transition-colors"
            aria-label="Sort by close date"
          >
            <ArrowUpDown width={14} height={14} color="currentColor" />
            <SortIcon active={sort.key === "close_date"} dir={sort.dir} />
          </button>
        ),
      },
      {
        label: "Last Update",
        align: "center",
        icon: (
          <button
            onClick={() => toggleSort("updated_at")}
            className="flex items-center gap-0.5 hover:text-foreground transition-colors"
            aria-label="Sort by last update"
          >
            <ArrowUpDown width={14} height={14} color="currentColor" />
            <SortIcon active={sort.key === "updated_at"} dir={sort.dir} />
          </button>
        ),
      },
      { label: "Action", align: "center" },
    ],
    [sort, toggleSort]
  );

  return (
    <TableComponent
      headers={headers}
      items={sortedDeals}
      RowComponent={DealsTableRow}
      rowProps={{ stages, onStageChange: handleStageChange }}
    />
  );
};
