"use client";

import React from "react";
import { UserRound, Briefcase, ClipboardList, Building2, Activity } from "lucide-react";
import { cn } from "@/lib/utils";
import { InitialsAvatar } from "@/components/shared/InitialsAvatar";
import type { SearchResultItem as SearchResultItemType, SearchResultKind } from "@/lib/search/types";

interface SearchResultItemProps {
  result: SearchResultItemType;
  variant?: "modal" | "page";
  isActive?: boolean;
  onClick?: () => void;
}

const KIND_CONFIG: Record<
  SearchResultKind,
  { label: string; icon: React.ElementType; color: string; bg: string }
> = {
  lead:     { label: "Lead",     icon: UserRound,    color: "text-violet-600 dark:text-violet-400",  bg: "bg-violet-100 dark:bg-violet-950/40"  },
  deal:     { label: "Deal",     icon: Briefcase,    color: "text-blue-600 dark:text-blue-400",      bg: "bg-blue-100 dark:bg-blue-950/40"      },
  task:     { label: "Task",     icon: ClipboardList, color: "text-amber-600 dark:text-amber-400",   bg: "bg-amber-100 dark:bg-amber-950/40"    },
  account:  { label: "Account",  icon: Building2,    color: "text-emerald-600 dark:text-emerald-400", bg: "bg-emerald-100 dark:bg-emerald-950/40" },
  activity: { label: "Activity", icon: Activity,     color: "text-pink-600 dark:text-pink-400",      bg: "bg-pink-100 dark:bg-pink-950/40"      },
};

/**
 * Formats an ISO date string to a short relative label (e.g. "2h ago", "3d ago").
 * Falls back to a locale date string when too old.
 */
function formatRelativeTime(isoString: string): string {
  const date = new Date(isoString);
  if (isNaN(date.getTime())) return "";
  const diffMs = Date.now() - date.getTime();
  const diffMin = Math.floor(diffMs / 60_000);
  if (diffMin < 1) return "just now";
  if (diffMin < 60) return `${diffMin}m ago`;
  const diffH = Math.floor(diffMin / 60);
  if (diffH < 24) return `${diffH}h ago`;
  const diffD = Math.floor(diffH / 24);
  if (diffD < 30) return `${diffD}d ago`;
  return date.toLocaleDateString(undefined, { month: "short", day: "numeric" });
}

export const SearchResultItem = ({
  result,
  variant = "page",
  isActive = false,
  onClick,
}: SearchResultItemProps) => {
  const cfg = KIND_CONFIG[result.recordKind];
  const KindIcon = cfg.icon;
  const isModal = variant === "modal";

  // Owner avatar: use ownerId to render an initials avatar as a fallback.
  // The ownerId is a UUID; we use its first segment as a display seed.
  const ownerInitial = result.ownerId ? result.ownerId.slice(0, 8) : "?";
  const relativeTime = result.updatedAt ? formatRelativeTime(result.updatedAt) : "";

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
      {/* Kind icon */}
      <div
        className={cn(
          "shrink-0 flex items-center justify-center rounded-lg",
          isModal ? "w-7 h-7" : "w-8 h-8",
          cfg.bg
        )}
      >
        <KindIcon size={isModal ? 13 : 15} className={cfg.color} />
      </div>

      {/* Text */}
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-1.5 flex-wrap">
          <span
            className={cn(
              "font-semibold text-foreground truncate",
              isModal ? "text-xs" : "text-sm"
            )}
          >
            {result.title}
          </span>
          <span
            className={cn(
              "text-[10px] font-bold px-1.5 py-0.5 rounded-md shrink-0",
              cfg.bg,
              cfg.color
            )}
          >
            {cfg.label}
          </span>
        </div>
        {result.subtitle && (
          <p
            className={cn(
              "text-muted-foreground truncate mt-0.5",
              isModal ? "text-[10px]" : "text-[11px]"
            )}
          >
            {result.subtitle}
          </p>
        )}
      </div>

      {/* Owner avatar + last-update (right side) */}
      <div className="shrink-0 flex items-center gap-2">
        {result.ownerId ? (
          <InitialsAvatar
            name={ownerInitial}
            className={isModal ? "w-5 h-5" : "w-6 h-6"}
            textClassName={isModal ? "text-[9px]" : "text-[10px]"}
          />
        ) : (
          <div
            className={cn(
              "rounded-full bg-muted/60 dark:bg-white/10 flex items-center justify-center shrink-0",
              isModal ? "w-5 h-5" : "w-6 h-6"
            )}
          >
            <UserRound size={isModal ? 9 : 11} className="text-muted-foreground" />
          </div>
        )}
        {relativeTime && (
          <span className="text-[10px] text-muted-foreground whitespace-nowrap">
            {relativeTime}
          </span>
        )}
        {/* Enter hint on active modal row */}
        {isModal && isActive && (
          <span className="text-[10px] text-blue-500 dark:text-blue-400 font-semibold">
            ↵
          </span>
        )}
      </div>
    </button>
  );
};

export default SearchResultItem;
