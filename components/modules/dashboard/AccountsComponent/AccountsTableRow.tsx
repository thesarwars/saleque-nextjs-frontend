"use client";

import React from "react";
import Image from "next/image";
import Link from "next/link";
import type { Account } from "@/lib/account/types";
import { tdBase } from "@/components/shared/CommonPageComponent/TableComponent";
import { cn } from "@/lib/utils";
import Email from "@/public/assets/saleque-icons/Email";
import Call from "@/public/assets/saleque-icons/Call";
import Comment from "@/public/assets/saleque-icons/Comment";
import { Badge } from "@/components/ui/badge";
import { InitialsAvatar } from "@/components/shared/InitialsAvatar";
import { Checkbox } from "@/components/ui/checkbox";

interface AccountsTableRowProps {
  item: Account;
  onAddComment: (account: Account) => void;
  selectedIds?: Set<string>;
  onToggleSelect?: (id: string) => void;
}

const getStatusColor = (status: string) => {
  switch (status) {
    case "Champion": return "text-blue-500 bg-blue-500/10";
    case "Strategic": return "text-emerald-500 bg-emerald-500/10";
    case "Growth": return "text-orange-400 bg-orange-400/10";
    case "Seed": return "text-amber-500 bg-amber-500/10";
    default: return "text-muted-foreground bg-muted/10";
  }
};

const formatPipelineValue = (value: number) => {
  if (value >= 1000) return `$${(value / 1000).toFixed(0)}k`;
  return `$${value.toLocaleString()}`;
};

const AccountsTableRowInner = ({ item, onAddComment, selectedIds, onToggleSelect }: AccountsTableRowProps) => {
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

      {/* Account Name */}
      <td className={cn(tdBase)}>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            {item.image ? (
              <div className="relative w-10 h-10 rounded-full overflow-hidden border border-border/50 dark:border-white/10 shrink-0">
                <Image
                  src={item.image}
                  alt={item.name}
                  fill
                  className="object-cover"
                />
              </div>
            ) : (
              <InitialsAvatar name={item.name} className="w-10 h-10 text-sm" />
            )}
            <div>
              <Link
                href={`/account/${item.id}`}
                className="text-sm font-bold text-foreground dark:text-white hover:text-blue-500 transition-colors cursor-pointer"
              >
                {item.name}
              </Link>
              <div className="text-[10px] text-muted-foreground font-medium line-clamp-1">
                {item.region || "—"}
              </div>
            </div>
          </div>
          <button
            onClick={() => onAddComment(item)}
            className="p-1 border rounded transition-all duration-200
                       border-gray-200 hover:border-gray-400
                       text-[#9e9e9b] hover:text-foreground hover:bg-gray-100
                       dark:border-white/10 dark:text-[#9e9e9b]
                       dark:hover:bg-white/5 dark:hover:border-white/20 dark:hover:text-white
                       active:scale-95"
          >
            <Comment width={12} height={12} />
          </button>
        </div>
      </td>

      {/* Industry */}
      <td className={cn(tdBase)}>
        <div className="flex flex-wrap gap-1">
          {item.segment && (
            <Badge variant="secondary" className="text-[9px] px-1.5 py-0 bg-muted/50 dark:bg-white/5 font-semibold text-muted-foreground">
              {item.segment}
            </Badge>
          )}
          {item.industry && (
            <Badge variant="secondary" className="text-[9px] px-1.5 py-0 bg-muted/50 dark:bg-white/5 font-semibold text-muted-foreground">
              {item.industry}
            </Badge>
          )}
          {!item.segment && !item.industry && (
            <span className="text-xs text-muted-foreground">—</span>
          )}
        </div>
      </td>

      {/* Status */}
      <td className={cn(tdBase, "text-center")}>
        <span className={cn("text-[10px] font-bold px-2.5 py-1 rounded", getStatusColor(item.status))}>
          {item.status}
        </span>
      </td>

      {/* Pipeline Value */}
      <td className={cn(tdBase, "text-center")}>
        <span className="text-sm font-bold text-foreground dark:text-white">
          {formatPipelineValue(item.pipelineValue)}
        </span>
      </td>

      {/* Open Deals */}
      <td className={cn(tdBase, "text-center")}>
        <span className="text-sm font-bold text-foreground dark:text-white">
          {item.openDeals}
        </span>
      </td>

      {/* Contacts */}
      <td className={cn(tdBase, "text-center")}>
        <span className="text-sm font-bold text-foreground dark:text-white">
          {item.contactsCount}
        </span>
      </td>

      {/* Size */}
      <td className={cn(tdBase, "text-center")}>
        <span className="text-sm font-bold text-foreground dark:text-white">
          {item.sizeEmployees ?? "—"}
        </span>
      </td>

      {/* Last Updates */}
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

export const AccountsTableRow = React.memo(AccountsTableRowInner);
