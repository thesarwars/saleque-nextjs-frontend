"use client";

import React from "react";
import Link from "next/link";
import type { Deal } from "@/lib/deal/types";
import NumberedPagination from "@/components/shared/NumberedPagination";

interface DealsContentProps {
  /** The current page's deals — not the full set. */
  deals: Deal[];
  onAddDeal?: () => void;
  page: number;
  totalPages: number;
  onPageChange: (page: number) => void;
  loading?: boolean;
}

const formatAmount = (amount: number, currency: string) => {
  if (amount === 0) return "—";
  if (amount >= 1_000_000) return `$${(amount / 1_000_000).toFixed(1)}M`;
  if (amount >= 1_000) return `$${(amount / 1_000).toFixed(0)}k`;
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: currency || "USD",
    maximumFractionDigits: 0,
  }).format(amount);
};

const getPriorityColor = (priority: string) => {
  switch (priority?.toLowerCase()) {
    case "high": return "text-red-500 bg-red-500/10";
    case "medium": return "text-amber-500 bg-amber-500/10";
    case "low": return "text-emerald-500 bg-emerald-500/10";
    default: return "text-muted-foreground bg-muted/10";
  }
};

const DealsContentInner = ({
  deals,
  onAddDeal,
  page,
  totalPages,
  onPageChange,
  loading = false,
}: DealsContentProps) => {
  return (
    <div className="flex flex-col gap-5 h-full">
      <div className="flex items-center justify-between px-1">
        <h2 className="text-lg font-bold text-foreground dark:text-white tracking-tight">
          Deals
        </h2>
        {onAddDeal && (
          <button
            type="button"
            onClick={onAddDeal}
            className="flex items-center gap-1.5 text-xs font-bold text-blue-500 hover:text-blue-400 transition-colors p-1.5 rounded-lg hover:bg-blue-500/10 active:scale-95"
          >
            <svg width="14" height="14" viewBox="0 0 14 14" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
              <path d="M7 1v12M1 7h12" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
            </svg>
            Add Deal
          </button>
        )}
      </div>

      <div className="bg-white dark:bg-[#111111] border border-border/50 dark:border-white/5 rounded-2xl shadow-sm divide-y divide-border/40 dark:divide-white/5 overflow-hidden flex-1 h-full min-h-[600px]">
        {deals.length > 0 ? (
          deals.map((deal) => (
            <div
              key={deal.id}
              className="flex items-center justify-between gap-4 px-6 py-4 hover:bg-muted/5 dark:hover:bg-white/2 transition-colors"
            >
              <div className="min-w-0 flex flex-col gap-0.5">
                <Link
                  href={`/deal/${deal.id}`}
                  className="text-sm font-bold text-foreground dark:text-white hover:text-blue-500 transition-colors line-clamp-1"
                >
                  {deal.name}
                </Link>
                <p className="text-xs text-muted-foreground line-clamp-1">
                  {[deal.contactName, deal.closeDate ? `Close: ${deal.closeDate}` : null]
                    .filter(Boolean)
                    .join(" · ") || "—"}
                </p>
              </div>

              <div className="flex items-center gap-3 shrink-0">
                {deal.priority && (
                  <span className={`text-[10px] font-bold px-2 py-0.5 rounded capitalize ${getPriorityColor(deal.priority)}`}>
                    {deal.priority}
                  </span>
                )}
                <span className="text-sm font-bold text-foreground dark:text-white">
                  {formatAmount(deal.amount, deal.currency)}
                </span>
              </div>
            </div>
          ))
        ) : (
          <div className="flex items-center justify-center h-full text-center py-10 text-muted-foreground font-medium italic">
            No deals linked to this account yet
          </div>
        )}
      </div>

      <NumberedPagination
        page={page}
        totalPages={totalPages}
        onPageChange={onPageChange}
        disabled={loading}
        className="pb-2"
      />
    </div>
  );
};

export const DealsContent = React.memo(DealsContentInner);
export default DealsContent;
