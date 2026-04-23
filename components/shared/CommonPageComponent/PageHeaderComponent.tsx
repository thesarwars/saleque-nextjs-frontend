"use client";

import React from "react";
import { cn } from "@/lib/utils";

interface PageHeaderComponentProps {
  title: string;
  icon?: React.ReactNode;
  actions?: React.ReactNode;
  className?: string;
  iconClassName?: string;
}

const PageHeaderComponentInner = ({
  title,
  icon,
  actions,
  className,
  iconClassName,
}: PageHeaderComponentProps) => {
  return (
    <div className={cn("flex flex-col sm:flex-row sm:items-center justify-between gap-4", className)}>
      <div className="flex items-center gap-3">
        {icon && (
          <div className={cn(
            "p-2.5 bg-[#f9fafb] dark:bg-[#10100f] rounded-lg border border-border/50 dark:border-white/5 flex items-center justify-center",
            iconClassName
          )}>
            {icon}
          </div>
        )}
        <h1 className="text-2xl font-bold text-foreground dark:text-white">{title}</h1>
      </div>

      {actions && (
        <div className="flex items-center gap-3">
          {actions}
        </div>
      )}
    </div>
  );
};

export const PageHeaderComponent = React.memo(PageHeaderComponentInner);
