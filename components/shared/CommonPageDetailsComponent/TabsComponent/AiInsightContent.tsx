"use client";

import React from "react";
import InsightItem from "./InsightItem";
import { Insight } from "../types";

interface AiInsightContentProps {
  insights: Insight[];
}

const AiInsightContentInner = ({ insights }: AiInsightContentProps) => {
  return (
    <div className="flex flex-col gap-6 h-full">
      <h2 className="text-lg font-bold text-foreground dark:text-white tracking-tight px-1">AI Insights</h2>
      <div className="bg-white dark:bg-[#111111] border border-border/50 dark:border-white/5 rounded-2xl p-4 shadow-sm divide-y divide-white/10 overflow-hidden flex-1 h-full min-h-[600px]">
        {insights.map((insight) => (
          <InsightItem key={insight.id} insight={insight} />
        ))}
      </div>
    </div>
  );
};

export const AiInsightContent = React.memo(AiInsightContentInner);
