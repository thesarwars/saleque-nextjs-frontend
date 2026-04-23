"use client";

import React from "react";
import GrowUp from "@/public/assets/saleque-icons/GrowUp";
import ClockNew from "@/public/assets/saleque-icons/ClockNew";
import Warning from "@/public/assets/saleque-icons/Warning";

import { Insight } from "../types";

interface InsightItemProps {
  insight: Insight;
}

const InsightItem = ({ insight }: InsightItemProps) => {
  const getIcon = (type: Insight["type"]) => {
    switch (type) {
        case "positive": return <GrowUp width={22} height={22} color="currentColor" />;
        case "neutral": return <ClockNew width={22} height={22} color="currentColor" />;
        case "negative": return <Warning width={22} height={22} color="currentColor" />;
        default: return <GrowUp width={22} height={22} color="currentColor" />;
    }
  };

  const getConfidenceColor = (type: Insight["type"]) => {
    switch (type) {
        case "positive": return "text-emerald-500 bg-emerald-500/10";
        case "neutral": return "text-amber-500 bg-amber-500/10";
        case "negative": return "text-red-500 bg-red-500/10";
        default: return "text-muted-foreground bg-muted/10";
    }
  };

  return (
    <div className="px-6 py-5 flex items-center gap-4 group hover:bg-white/5 transition-all cursor-pointer">
      <div className="shrink-0 text-foreground dark:text-white group-hover:text-blue-500 transition-colors">
        {getIcon(insight.type)}
      </div>
      <div className="flex flex-col gap-1 flex-1 min-w-0">
        <div className="flex items-center justify-between gap-4 w-full">
          <span className="text-sm font-bold text-foreground dark:text-white truncate tracking-tight">{insight.title}</span>
          <span className={`text-[11px] font-bold px-1.5 py-0.5 rounded shadow-sm ${getConfidenceColor(insight.type)}`}>
            {insight.confidence}%
          </span>
        </div>
        <p className="text-[11px] font-medium text-muted-foreground group-hover:text-foreground dark:group-hover:text-white/80 transition-colors leading-relaxed">
          {insight.description}
        </p>
      </div>
    </div>
  );
};

export default React.memo(InsightItem);
