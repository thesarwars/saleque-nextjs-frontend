"use client";

import React, { useState } from "react";
import CaretDown from "@/public/assets/saleque-icons/Dropdown";
import type { Lead } from "@/lib/lead/types";
import MetricItem from "../../../../shared/CommonPageDetailsComponent/SidebarCard/MetricItem";

interface EngagementMetricsCardProps {
  metrics: Lead["engagementMetrics"];
}

const EngagementMetricsCard = ({ metrics }: EngagementMetricsCardProps) => {
  const [isOpen, setIsOpen] = useState(true);

  return (
    <div className="flex flex-col w-full">
      <div 
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center gap-2 group cursor-pointer w-fit mb-6 select-none"
      >
        <h3 className="text-base font-bold text-foreground dark:text-white tracking-tight group-hover:text-blue-500 transition-colors">
          Engagement Metrics
        </h3>
        <CaretDown 
          width={18} height={18} color="currentColor" 
          className={`opacity-40 group-hover:opacity-100 transition-all duration-300 ${isOpen ? "rotate-0" : "-rotate-90"}`} 
        />
      </div>

      <div className={`grid transition-all duration-300 ease-in-out ${isOpen ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"}`}>
        <div className="overflow-hidden">
          <div className="bg-white dark:bg-[#111111] border border-border/50 dark:border-white/5 rounded-2xl p-6 shadow-sm flex flex-col gap-8">
            {metrics.length > 0 ? (
              metrics.map((metric) => (
                <MetricItem key={metric.id} metric={metric} />
              ))
            ) : (
              <div className="py-10 text-center text-muted-foreground italic text-sm">
                Engagement data is being collected...
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default EngagementMetricsCard;
