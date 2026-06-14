"use client";

import React, { memo } from "react";
import DotsThreeVertical from "@/public/assets/saleque-icons/DotsThreeVertical";
import Factory from "@/public/assets/saleque-icons/Factory";
import Dollar from "@/public/assets/saleque-icons/Dollar";
import type { Deal } from "@/lib/deal/types";

interface DealsCardContentProps {
  deal: Deal;
}

// Helpers are module-level (not recreated per render)
const formatCurrency = (amount: number) =>
  new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  }).format(amount);

const getPriorityStyles = (priority: string): React.CSSProperties => {
  const p = priority.toLowerCase();
  switch (p) {
    case "high":   return { color: "#ef4444", backgroundColor: "#ef44441a" };
    case "medium": return { color: "#f97316", backgroundColor: "#f973161a" };
    case "low":    return { color: "#3b82f6", backgroundColor: "#3b82f61a" };
    default:       return { color: "#6b7280", backgroundColor: "#6b72801a" };
  }
};

const DealsCardContentComponent = ({ deal }: DealsCardContentProps) => {
  return (
    <div className="p-4 flex flex-col gap-4 bg-white dark:bg-[#1d1d1d] border border-border/50 dark:border-white/5 rounded-xl hover:shadow-lg hover:shadow-black/5 transition-all duration-300 group">
      {/* 1. Header Section */}
      <div className="flex justify-between items-start gap-2">
        <div className="space-y-1 overflow-hidden">
          <h4 className="text-base font-bold text-gray-900 dark:text-white truncate group-hover:text-blue-500 transition-colors">
            {deal.name}
          </h4>
          <p className="text-[14px] text-gray-500 dark:text-[#9e9e9b] font-medium truncate">
            {deal.contactName
              ? `${deal.contactName}${deal.contactEmail ? `, ${deal.contactEmail.split("@")[0]}` : ""}`
              : deal.contactEmail?.split("@")[0] ?? "—"}
          </p>
        </div>
        <button className="text-gray-400 hover:text-gray-600 dark:hover:text-white transition-colors p-1 shrink-0">
          <DotsThreeVertical width={20} height={20} color="currentColor" />
        </button>
      </div>

      {/* 2. Horizontal Divider */}
      <div className="border-b border-gray-200/60 dark:border-white/5 -mx-4" />

      {/* 3. Priority Section */}
      <div className="flex flex-wrap gap-2">
        <span
          className="text-[10px] font-bold px-2 py-1 rounded-md uppercase tracking-wider"
          style={getPriorityStyles(deal.priority)}
        >
          {deal.priority}
        </span>
        {deal.tags.length > 0 && (
          <span className="text-[10px] font-semibold px-2 py-1 rounded-md bg-muted/50 dark:bg-white/5 text-muted-foreground uppercase tracking-wider">
            {deal.tags[0]}
          </span>
        )}
      </div>

      {/* 4. Details Section (Account/Company, Amount, Last Update) */}
      <div className="flex-1 space-y-3">
        <div className="flex items-center gap-3 text-gray-500 dark:text-[#9e9e9b]">
          <div className="w-5 h-5 flex items-center justify-center">
            <Factory width={18} height={18} color="currentColor" />
          </div>
          <span className="text-[14px] font-medium truncate">
            {deal.accountId ?? "—"}
          </span>
        </div>

        <div className="flex items-center gap-3 text-gray-500 dark:text-[#9e9e9b]">
          <div className="w-5 h-5 flex items-center justify-center">
            <Dollar width={18} height={18} color="currentColor" />
          </div>
          <span className="text-sm font-bold text-gray-900 dark:text-white">
            {formatCurrency(deal.amount)}
          </span>
        </div>

        <div className="text-[14px] text-gray-400 dark:text-[#9e9e9b] font-medium pt-2">
          Last Update: {deal.lastUpdate}
        </div>
      </div>
    </div>
  );
};

/**
 * DealsCardContent is memo-wrapped. Since the card already has a memo guard
 * above it, this is the final line of defence — it ensures the JSX subtree is
 * not re-evaluated even if the card wrapper re-renders for sortable offset
 * reasons (transform/transition changes).
 */
export const DealsCardContent = memo(
  DealsCardContentComponent,
  (prev, next) => prev.deal.id === next.deal.id && prev.deal.updatedAt === next.deal.updatedAt
);
