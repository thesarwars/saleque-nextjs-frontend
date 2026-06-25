"use client";

import React from "react";
import Link from "next/link";
import { cn } from "@/lib/utils";

interface MenuItemProps {
  icon: React.ReactNode;
  label: string;
  href: string;
  isActive?: boolean;
  isOpen?: boolean;
  onClick?: () => void;
  className?: string;
  badge?: string | number;
}

export const MenuItem = ({
  icon,
  label,
  href,
  isActive,
  isOpen = true,
  onClick,
  className,
  badge,
}:MenuItemProps) => {
  return (
    <Link
      href={href}
      onClick={onClick}
      className={cn(
        "flex items-center transition-all duration-200 group relative mx-3 rounded-lg py-2.5",
        // Open vs Closed Layout - Forced narrow on lg
        "justify-center mx-3 xl:justify-start xl:pl-5 xl:gap-3",
        !isOpen && "xl:justify-center xl:mx-3 xl:pl-0 xl:gap-0",

        // Active vs Inactive State
        isActive
          ? "bg-[#f4f4f5] dark:bg-[#1c1c1b] text-foreground font-semibold shadow-sm"
          : "text-muted-foreground hover:bg-[#f4f4f5]/60 dark:hover:bg-[#1c1c1b]/60 hover:text-foreground",
        className
      )}
    >
      <div className={cn("shrink-0 w-5 h-5 flex items-center justify-center relative",
        isActive ? "text-foreground" : "text-muted-foreground group-hover:text-foreground")}>
        {React.isValidElement<{ color?: string }>(icon)
          ? React.cloneElement(icon, { color: "currentColor" })
          : icon}
        {/* Badge dot for collapsed sidebar */}
        {badge !== undefined && badge !== "" && !isOpen && (
          <span className="absolute -top-1 -right-1 w-2 h-2 rounded-full bg-primary" />
        )}
      </div>

      {isOpen && (
        <span className="hidden xl:inline-flex items-center gap-2 text-sm whitespace-nowrap animate-in fade-in duration-500">
          {label}
          {badge !== undefined && badge !== "" && (
            <span className="text-[10px] font-semibold px-1.5 py-0.5 rounded-full bg-primary/15 text-primary leading-none shrink-0">
              {badge}
            </span>
          )}
        </span>
      )}

      {/* Tooltip for collapsed mode - Show on lg even if isOpen technically true */}
      {(!isOpen || true) && (
        <div className={cn(
          "absolute left-full ml-4 px-2 py-1 bg-popover text-popover-foreground text-xs rounded opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none z-50 whitespace-nowrap border shadow-md",
          isOpen && "xl:hidden"
        )}>
          {label}
        </div>
      )}
    </Link>
  );
};