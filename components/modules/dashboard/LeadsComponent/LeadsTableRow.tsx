"use client";

import React from "react";
import Link from "next/link";
import type { Lead } from "@/lib/lead/types";
import { tdBase } from "@/components/shared/CommonPageComponent/TableComponent";
import { cn } from "@/lib/utils";
import Email from "@/public/assets/saleque-icons/Email";
import Call from "@/public/assets/saleque-icons/Call";
import Comment from "@/public/assets/saleque-icons/Comment";
import { InitialsAvatar } from "@/components/shared/InitialsAvatar";
import { Checkbox } from "@/components/ui/checkbox";

interface LeadsTableRowProps {
  item: Lead;
  onAddComment: (lead: Lead) => void;
  onEdit: (lead: Lead) => void;
  onDeleted: () => void;
  selectedIds?: Set<string>;
  onToggleSelect?: (id: string) => void;
}

const getStatusColor = (status: Lead["status"]) => {
  switch (status) {
    case "Hot": return "text-[#FF5E15] bg-[#FF5E15]/10";
    case "Qualified": return "text-emerald-500 bg-emerald-500/10";
    case "Warm": return "text-orange-400 bg-orange-400/10";
    case "Natural": return "text-amber-600 bg-amber-600/10";
    case "Cold": return "text-blue-500 bg-blue-500/10";
    default: return "text-muted-foreground bg-muted/10";
  }
};

const LeadsTableRowInner = ({ item, selectedIds, onToggleSelect }: LeadsTableRowProps) => {
  return (
    <tr className="hover:bg-muted/5 dark:hover:bg-white/2 transition-colors group">
      {/* Select */}
      <td className={cn(tdBase, "w-10 px-4!")}>
        <Checkbox
          checked={selectedIds?.has(item.id) ?? false}
          onCheckedChange={() => onToggleSelect?.(item.id)}
          aria-label={`Select ${item.name}`}
        />
      </td>

      {/* Name */}
      <td className={cn(tdBase)}>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <InitialsAvatar name={item.name} className="w-10 h-10 text-sm" />
            <div>
              <Link
                href={`/lead/${item.id}`}
                className="text-sm font-bold text-foreground dark:text-white hover:text-blue-500 transition-colors cursor-pointer"
              >
                {item.name}
              </Link>
              <div className="text-[10px] text-muted-foreground font-medium line-clamp-1">
                {item.title}
              </div>
            </div>
          </div>
        <button
          disabled
          title="Comments coming soon"
          className={cn(
            "p-1 border rounded",
            "border-gray-300 text-gray-400 dark:border-white/15 dark:text-[#9e9e9b]",
            "cursor-not-allowed"
          )}
        >
          <Comment width={12} height={12} />
        </button>
        </div>
      </td>

      {/* Company */}
      <td className={cn(tdBase)}>
        <span className="text-sm font-semibold text-foreground dark:text-white">
          {item.company}
        </span>
      </td>

      {/* Contact */}
      <td className={cn(tdBase)}>
        <div className="text-xs font-medium text-foreground dark:text-white">
          {item.email}
        </div>
        <div className="text-[10px] text-muted-foreground mt-0.5">
          {item.phone}
        </div>
      </td>

      {/* Status */}
      <td className={cn(tdBase, "text-center")}>
        <span className={cn("text-[10px] font-bold px-2.5 py-1 rounded", getStatusColor(item.status))}>
          {item.status}
        </span>
      </td>

      {/* Source */}
      <td className={cn(tdBase, "text-center")}>
        <span className="text-sm font-medium text-muted-foreground dark:text-white">
          {item.source}
        </span>
      </td>

      {/* Potential */}
      <td className={cn(tdBase, "text-center")}>
        <span className="text-sm font-bold text-foreground dark:text-white">
          ${item.dealPotential.toLocaleString()}
        </span>
      </td>

      {/* Updates */}
      <td className={cn(tdBase, "text-center")}>
        <span className="text-sm font-medium text-muted-foreground dark:text-white">
          {item.lastUpdate}
        </span>
      </td>

      {/* Actions */}
      <td className={cn(tdBase, "text-center")}>
        <div className="flex items-center justify-center gap-2">
          <button className="p-1.5 text-muted-foreground dark:text-white hover:text-blue-500 dark:hover:text-blue-400 hover:bg-blue-500/10 rounded-md transition-all">
            <Email width={18} height={18} color="currentColor" />
          </button>
          <button className="p-1.5 text-muted-foreground dark:text-white hover:text-emerald-500 dark:hover:text-emerald-400 hover:bg-emerald-500/10 rounded-md transition-all">
            <Call width={18} height={18} color="currentColor" />
          </button>
        </div>
      </td>
    </tr>
  );
};

export const LeadsTableRow = React.memo(LeadsTableRowInner);
