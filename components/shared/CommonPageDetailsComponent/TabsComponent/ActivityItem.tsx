"use client";

import React from "react";
import Email from "@/public/assets/saleque-icons/Email";
import FileText from "@/public/assets/saleque-icons/FileText";
import LeadChart from "@/public/assets/saleque-icons/LeadChart";

// --- Helpers (Logic Placement Outside) ---

const getIcon = (type: string) => {
  const normalizedType = type.toLowerCase();
  switch (normalizedType) {
    case "email":
      return <Email width={20} height={20} color="currentColor" />;
    case "form":
      return <FileText width={20} height={20} color="currentColor" />;
    case "webinar":
      return <LeadChart width={20} height={20} color="currentColor" />;
    default:
      return null;
  }
};

const getIconBg = (type: string) => {
  const normalizedType = type.toLowerCase();
  switch (normalizedType) {
    case "email":
      return "bg-blue-600/10 text-blue-600 border-blue-600/20";
    case "form":
      return "bg-amber-500/10 text-amber-500 border-amber-500/20";
    case "webinar":
      return "bg-purple-600/10 text-purple-600 border-purple-600/20";
    default:
      return "bg-muted text-muted-foreground";
  }
};

import { Activity } from "../types";

interface ActivityItemProps {
  item: Activity;
  isLast: boolean;
}

const ActivityItemInner = ({ item, isLast }: ActivityItemProps) => {
  return (
    <div className="relative flex items-start gap-6 group">
      {/* Connector Line - Only visible between icons */}
      {!isLast && (
        <div className="absolute left-6 top-[52px] bottom-[-40px] w-px bg-white/10 group-hover:bg-blue-500/30 transition-colors" />
      )}
      
      <div className={`p-3 rounded-xl border z-10 transition-transform group-hover:scale-110 shadow-lg ${getIconBg(item.type)}`}>
        {getIcon(item.type)}
      </div>

      <div className="flex flex-col gap-1.5 pt-1 flex-1 min-w-0">
        <div className="flex items-baseline gap-2 overflow-hidden">
          <span className="text-base font-bold text-foreground dark:text-white capitalize tracking-tight truncate">
            {item.title}
          </span>
          <span className="text-[10px] font-medium text-muted-foreground uppercase tracking-widest whitespace-nowrap">
            • {item.date}
          </span>
        </div>
        <p className="text-sm font-medium text-muted-foreground group-hover:text-foreground dark:group-hover:text-white/80 transition-colors leading-relaxed">
          {item.description}
        </p>
      </div>
    </div>
  );
};

export const ActivityItem = React.memo(ActivityItemInner);
export default ActivityItem;
