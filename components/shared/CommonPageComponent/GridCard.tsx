"use client";

import React from "react";
import { cn } from "@/lib/utils";

interface GridCardProps {
  children: React.ReactNode;
  className?: string;
  onClick?: () => void;
}

export const GridCard = ({ children, className, onClick }: GridCardProps) => {
  return (
    <div
      onClick={onClick}
      className={cn(
        "bg-white dark:bg-[#111111] border border-border/50 dark:border-white/5 rounded-xl p-5 shadow-sm hover:shadow-md transition-all overflow-hidden flex flex-col gap-4",
        onClick && "cursor-pointer",
        className
      )}
    >
      {children}
    </div>
  );
};
