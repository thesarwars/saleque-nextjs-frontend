"use client";

import React from "react";
import Image from "next/image";
import { UserRound, Briefcase, ClipboardList, Building2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { SearchResult, SearchResultType, BadgeVariant } from "./searchMockData";

interface SearchResultItemProps {
  result: SearchResult;
  variant?: "modal" | "page";
  isActive?: boolean;
  onClick?: () => void;
}

const TYPE_CONFIG: Record<
  SearchResultType,
  { label: string; icon: React.ElementType; color: string; bg: string }
> = {
  lead:    { label: "Lead",    icon: UserRound,    color: "text-violet-600 dark:text-violet-400", bg: "bg-violet-100 dark:bg-violet-950/40" },
  deal:    { label: "Deal",    icon: Briefcase,    color: "text-blue-600 dark:text-blue-400",     bg: "bg-blue-100 dark:bg-blue-950/40"     },
  task:    { label: "Task",    icon: ClipboardList, color: "text-amber-600 dark:text-amber-400",   bg: "bg-amber-100 dark:bg-amber-950/40"   },
  account: { label: "Account", icon: Building2,    color: "text-emerald-600 dark:text-emerald-400", bg: "bg-emerald-100 dark:bg-emerald-950/40" },
};

const BADGE_STYLES: Record<BadgeVariant, string> = {
  green:  "text-emerald-700 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200/60 dark:border-emerald-800/30",
  blue:   "text-blue-700 dark:text-blue-400 bg-blue-50 dark:bg-blue-950/30 border border-blue-200/60 dark:border-blue-800/30",
  amber:  "text-amber-700 dark:text-amber-400 bg-amber-50 dark:bg-amber-950/30 border border-amber-200/60 dark:border-amber-800/30",
  red:    "text-red-700 dark:text-red-400 bg-red-50 dark:bg-red-950/30 border border-red-200/60 dark:border-red-800/30",
  violet: "text-violet-700 dark:text-violet-400 bg-violet-50 dark:bg-violet-950/30 border border-violet-200/60 dark:border-violet-800/30",
  gray:   "text-muted-foreground bg-muted/60 dark:bg-white/5 border border-border/60",
};

export const SearchResultItem = ({
  result,
  variant = "page",
  isActive = false,
  onClick,
}: SearchResultItemProps) => {
  const cfg = TYPE_CONFIG[result.type];
  const TypeIcon = cfg.icon;
  const isModal = variant === "modal";

  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        "w-full flex items-center gap-3 text-left transition-colors duration-100 cursor-pointer",
        isModal ? "px-4 py-2.5" : "px-5 py-3 border-b border-border/40",
        isActive
          ? "bg-blue-50 dark:bg-blue-950/20"
          : "hover:bg-muted/30 dark:hover:bg-white/[0.03]"
      )}
    >
      {/* Type icon */}
      <div className={cn("shrink-0 flex items-center justify-center rounded-lg", isModal ? "w-7 h-7" : "w-8 h-8", cfg.bg)}>
        <TypeIcon size={isModal ? 13 : 15} className={cfg.color} />
      </div>

      {/* Avatar — only on page variant */}
      {!isModal && result.image && (
        <div className="relative w-8 h-8 rounded-full overflow-hidden border border-border/50 dark:border-white/10 shrink-0">
          <Image src={result.image} alt={result.title} fill className="object-cover" />
        </div>
      )}

      {/* Text */}
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-1.5 flex-wrap">
          <span className={cn("font-semibold text-foreground truncate", isModal ? "text-xs" : "text-sm")}>
            {result.title}
          </span>
          <span className={cn("text-[10px] font-bold px-1.5 py-0.5 rounded-md", cfg.bg, cfg.color)}>
            {cfg.label}
          </span>
          <span className={cn("text-[10px] font-semibold px-1.5 py-0.5 rounded-md", BADGE_STYLES[result.badgeVariant])}>
            {result.badge}
          </span>
          {result.value && (
            <span className="text-[10px] font-medium text-muted-foreground bg-muted/50 dark:bg-white/5 border border-border/50 px-1.5 py-0.5 rounded-md">
              {result.value}
            </span>
          )}
        </div>
        <p className={cn("text-muted-foreground truncate mt-0.5", isModal ? "text-[10px]" : "text-[11px]")}>
          {result.subtitle}
        </p>
      </div>

      {/* Arrow — only on modal */}
      {isModal && isActive && (
        <span className="shrink-0 text-[10px] text-blue-500 dark:text-blue-400 font-semibold">↵</span>
      )}
    </button>
  );
};

export default SearchResultItem;
