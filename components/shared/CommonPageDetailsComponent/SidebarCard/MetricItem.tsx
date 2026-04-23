"use client";

import React, { useEffect, useState } from "react";
import { cn } from "@/lib/utils";

interface MetricItemProps {
  metric: {
    id: string;
    label: string;
    value: number;
    color: string;
    statusText?: string;
  };
}

const MetricItem = ({ metric }: MetricItemProps) => {
  const [width, setWidth] = useState(0);

  useEffect(() => {
    const timer = setTimeout(() => {
      setWidth(metric.value);
    }, 100);
    return () => clearTimeout(timer);
  }, [metric.value]);

  return (
    <div className="flex flex-col gap-3 group transition-transform hover:translate-x-1">
      <div className="flex items-center justify-between">
        <span className="text-xs font-bold text-foreground dark:text-white tracking-tight">
          {metric.label}
        </span>
     
        <span className={cn("text-xs font-bold", metric.color.replace('bg-', 'text-'))}>
          {metric.statusText ? metric.statusText : `${metric.value}%`}
        </span>
      </div>

      {/* Progress Bar Container */}
      <div className="relative h-1.5 w-full rounded-full overflow-hidden">
        
        {/* Background Track */}
        <div className={cn("absolute inset-0 opacity-20", metric.color)} />
        
        {/* Actual Progress Fill */}
        <div 
          className={cn(
            "absolute inset-0 h-full rounded-full transition-all duration-1000 ease-out", 
            metric.color
          )}
          style={{ width: `${width}%` }}
        />
      </div>
    </div>
  );
};

export default React.memo(MetricItem);
