"use client";

import React from "react";
import { cn } from "@/lib/utils";

interface DetailsSidebarProps {
  children: React.ReactNode;
  className?: string;
}

const DetailsSidebarInner = ({ children, className }: DetailsSidebarProps) => {
  return (
    <div className={cn(
      "flex flex-col gap-10 w-full max-w-sm lg:max-w-md xl:max-w-lg shrink-0",
      className
    )}>
      {children}
    </div>
  );
};

export const DetailsSidebar = React.memo(DetailsSidebarInner);
