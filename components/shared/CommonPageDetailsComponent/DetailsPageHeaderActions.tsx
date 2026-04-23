"use client";

import React from "react";
import { cn } from "@/lib/utils";
import { HeaderAction } from "./types";

interface DetailsPageHeaderActionsProps {
  actions: HeaderAction[];
  className?: string;
}

const DetailsPageHeaderActionsInner = ({
  actions,
  className,
}: DetailsPageHeaderActionsProps) => {
  return (
    <div className={cn("flex items-center gap-3", className)}>
      {actions.map((action, index) => {
        const isIconOnly = !action.label && action.icon;
        
        return (
          <button
            key={index}
            onClick={action.onClick}
            className={cn(
              "transition-all active:scale-95",
              isIconOnly 
                ? "p-2 text-muted-foreground hover:text-foreground dark:hover:text-white hover:bg-white/5 bg-transparent border border-border/50 dark:border-white/20 rounded-lg"
                : "px-5 py-2 bg-transparent border border-border/50 dark:border-white/20 text-foreground dark:text-white text-xs font-bold rounded-lg hover:bg-white/5",
              action.className
            )}
          >
            <div className="flex items-center gap-2">
              {action.icon}
              {action.label}
            </div>
          </button>
        );
      })}
    </div>
  );
};

export const DetailsPageHeaderActions = React.memo(DetailsPageHeaderActionsInner);
export default DetailsPageHeaderActions;
