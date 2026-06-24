"use client";

import React from "react";
import { cn } from "@/lib/utils";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";

interface DetailsSidebarProps {
  children: React.ReactNode;
  className?: string;
  /** Title shown in the mobile drawer header. */
  sheetTitle?: string;
  /**
   * Controlled open state for the mobile drawer. When `onOpenChange` is provided,
   * the sidebar renders inline in the grid on `lg+` and inside a right-side Sheet on
   * mobile (the trigger lives elsewhere, e.g. the tabs row). Omit `onOpenChange` to
   * keep the original always-stacked layout — existing detail pages stay untouched.
   */
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
}

const sidebarShell = "flex flex-col gap-10 w-full max-w-sm lg:max-w-md xl:max-w-lg shrink-0";

const DetailsSidebarInner = ({
  children,
  className,
  sheetTitle = "Details",
  open,
  onOpenChange,
}: DetailsSidebarProps) => {
  // Backward-compatible path: no controlled drawer -> original stacked layout.
  if (!onOpenChange) {
    return <div className={cn(sidebarShell, className)}>{children}</div>;
  }

  return (
    <>
      {/* Desktop: cards stacked in the grid column as before */}
      <div className={cn(sidebarShell, "hidden lg:flex", className)}>{children}</div>

      {/* Mobile: cards live behind a right-side drawer (trigger lives in the tabs row) */}
      <Sheet open={open} onOpenChange={onOpenChange}>
        <SheetContent
          side="right"
          className="w-[88%] sm:max-w-md overflow-y-auto bg-white dark:bg-[#000000] custom-scrollbar"
        >
          <SheetHeader className="border-b border-border/50 dark:border-white/10">
            <SheetTitle className="text-lg font-bold text-foreground dark:text-white">
              {sheetTitle}
            </SheetTitle>
          </SheetHeader>
          <div className="flex flex-col gap-8 px-4 pb-8">{children}</div>
        </SheetContent>
      </Sheet>
    </>
  );
};

export const DetailsSidebar = React.memo(DetailsSidebarInner);
