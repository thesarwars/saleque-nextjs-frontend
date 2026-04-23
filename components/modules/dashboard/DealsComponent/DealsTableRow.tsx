"use client";

import React from "react";
import Image from "next/image";
import Link from "next/link";
import { Deal } from "./DealsDemoData";
import { tdBase } from "@/components/shared/CommonPageComponent/TableComponent";
import { cn } from "@/lib/utils";
import DotsThreeVertical from "@/public/assets/saleque-icons/DotsThreeVertical";
import Email from "@/public/assets/saleque-icons/Email";
import Call from "@/public/assets/saleque-icons/Call";
import Comment from "@/public/assets/saleque-icons/Comment";

interface DealsTableRowProps {
  item: Deal;
  onAddComment: (deal: Deal) => void;
}

const getStageColor = (stage: Deal["stage"]) => {
  // Use the color from the stage object if available, otherwise fallback to defaults
  switch (stage.name) {
    case "Discovery": return "text-blue-500 bg-blue-500/10";
    case "Qualification": return "text-purple-500 bg-purple-500/10";
    case "Proposal": return "text-amber-500 bg-amber-500/10";
    case "Negotiation": return "text-[#FFD700] bg-[#FFD700]/10";
    case "Closed Won": return "text-emerald-500 bg-emerald-500/10";
    case "Closed Lost": return "text-rose-500 bg-rose-500/10";
    default: return "text-muted-foreground bg-muted/10";
  }
};

const getPriorityColor = (priority: Deal["priority"]) => {
  switch (priority) {
    case "High": return "text-[#FF5E15] bg-[#FF5E15]/10";
    case "Medium": return "text-blue-500 bg-blue-500/10";
    case "Low": return "text-muted-foreground bg-muted/10";
    default: return "text-muted-foreground bg-muted/10";
  }
};

const DealsTableRowInner = ({ item, onAddComment }: DealsTableRowProps) => {
  return (
    <tr className="hover:bg-muted/5 dark:hover:bg-white/2 transition-colors group">
      {/* Deal Name */}
      <td className={cn(tdBase)}>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="relative w-10 h-10 rounded-full overflow-hidden border border-border/50 dark:border-white/10 shrink-0">
              <Image
                src={item.image || "/assets/avatar.jpeg"}
                alt={item.name}
                fill
                className="object-cover"
              />
            </div>
            <div>
              <Link
                href={`/deal/${item.id}`}
                className="text-sm font-bold text-foreground dark:text-white hover:text-blue-500 transition-colors cursor-pointer"
              >
                {item.name}
              </Link>
              <div className="text-[10px] text-muted-foreground font-medium line-clamp-1">
                {item.contactName}, {item.contactEmail}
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
                       active:scale-95 ml-2"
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

      {/* Amount */}
      <td className={cn(tdBase)}>
        <span className="text-sm font-bold text-foreground dark:text-white">
          ${item.amount.toLocaleString()}
        </span>
      </td>

      {/* Stage */}
      <td className={cn(tdBase, "text-center")}>
        <span className={cn("text-[10px] font-bold px-2.5 py-1 rounded inline-block", getStageColor(item.stage))}>
          {item.stage.name}
        </span>
      </td>

      {/* Priority */}
      <td className={cn(tdBase, "text-center")}>
        <span className={cn("text-[10px] font-bold px-2.5 py-1 rounded inline-block", getPriorityColor(item.priority))}>
          {item.priority}
        </span>
      </td>

      {/* Last Updates */}
      <td className={cn(tdBase, "text-center")}>
        <span className="text-sm font-medium text-muted-foreground dark:text-white">
          {item.lastUpdates}
        </span>
      </td>

      {/* Created At */}
      <td className={cn(tdBase, "text-center")}>
        <div className="text-sm font-medium text-muted-foreground dark:text-white">
          {item.createdAt}
        </div>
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
          <button className="p-1.5 text-foreground/50 dark:text-white/60 hover:text-foreground dark:hover:text-white hover:bg-muted dark:hover:bg-white/10 rounded-md transition-all">
            <DotsThreeVertical width={18} height={18} color="currentColor" />
          </button>
        </div>
      </td>
    </tr>
  );
};

export const DealsTableRow = React.memo(DealsTableRowInner);
