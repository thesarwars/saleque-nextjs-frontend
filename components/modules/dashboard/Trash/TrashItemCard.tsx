"use client";

import React from "react";
import Image from "next/image";
import {
  RotateCcw,
  Trash2,
  UserRound,
  Briefcase,
  ClipboardList,
  Building2,
  AlertTriangle,
  Zap,
} from "lucide-react";
import { cn } from "@/lib/utils";
import type { TrashedItem, TrashItemType, BadgeVariant } from "@/lib/trash/types";

interface TrashItemCardProps {
  item: TrashedItem;
  isSelected: boolean;
  onSelect: (id: string, checked: boolean) => void;
  onRestore: (id: string) => void;
  onDelete: (id: string) => void;
}

const TYPE_CONFIG: Record<
  TrashItemType,
  { label: string; icon: React.ElementType; color: string; bg: string }
> = {
  lead: {
    label: "Lead",
    icon: UserRound,
    color: "text-violet-600 dark:text-violet-400",
    bg: "bg-violet-100 dark:bg-violet-950/40",
  },
  deal: {
    label: "Deal",
    icon: Briefcase,
    color: "text-blue-600 dark:text-blue-400",
    bg: "bg-blue-100 dark:bg-blue-950/40",
  },
  task: {
    label: "Task",
    icon: ClipboardList,
    color: "text-amber-600 dark:text-amber-400",
    bg: "bg-amber-100 dark:bg-amber-950/40",
  },
  account: {
    label: "Account",
    icon: Building2,
    color: "text-emerald-600 dark:text-emerald-400",
    bg: "bg-emerald-100 dark:bg-emerald-950/40",
  },
  activity: {
    label: "Activity",
    icon: Zap,
    color: "text-gray-600 dark:text-gray-400",
    bg: "bg-gray-100 dark:bg-gray-800/40",
  },
};

const BADGE_STYLES: Record<BadgeVariant, string> = {
  green:
    "text-emerald-700 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200/60 dark:border-emerald-800/30",
  blue: "text-blue-700 dark:text-blue-400 bg-blue-50 dark:bg-blue-950/30 border border-blue-200/60 dark:border-blue-800/30",
  amber:
    "text-amber-700 dark:text-amber-400 bg-amber-50 dark:bg-amber-950/30 border border-amber-200/60 dark:border-amber-800/30",
  red: "text-red-700 dark:text-red-400 bg-red-50 dark:bg-red-950/30 border border-red-200/60 dark:border-red-800/30",
  violet:
    "text-violet-700 dark:text-violet-400 bg-violet-50 dark:bg-violet-950/30 border border-violet-200/60 dark:border-violet-800/30",
  gray: "text-muted-foreground bg-muted/60 dark:bg-white/5 border border-border/60",
};

const getDaysRemaining = (expiresAt: string): number => {
  const now = new Date();
  const expiry = new Date(expiresAt);
  return Math.ceil((expiry.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
};

const formatDate = (iso: string): string =>
  new Date(iso).toLocaleDateString([], {
    month: "short",
    day: "numeric",
    year: "numeric",
  });

export const TrashItemCard = ({
  item,
  isSelected,
  onSelect,
  onRestore,
  onDelete,
}: TrashItemCardProps) => {
  const cfg = TYPE_CONFIG[item.type];
  const TypeIcon = cfg.icon;
  const daysLeft = getDaysRemaining(item.expiresAt);
  const isExpired = daysLeft <= 0;
  const isExpiringSoon = !isExpired && daysLeft <= 7;

  return (
    <div
      className={cn(
        "flex items-center gap-3 px-4 py-3 border-b border-border/40 transition-colors duration-150 group",
        isSelected
          ? "bg-blue-50/60 dark:bg-blue-950/10"
          : "hover:bg-muted/20 dark:hover:bg-white/[0.02]"
      )}
    >
      {/* Checkbox */}
      <input
        type="checkbox"
        checked={isSelected}
        onChange={(e) => onSelect(item.id, e.target.checked)}
        className="w-4 h-4 rounded border-border/60 accent-blue-600 cursor-pointer shrink-0"
      />

      {/* Type Icon */}
      <div
        className={cn(
          "w-8 h-8 rounded-lg flex items-center justify-center shrink-0",
          cfg.bg
        )}
      >
        <TypeIcon size={15} className={cfg.color} />
      </div>

      {/* Avatar */}
      {item.image && (
        <div className="relative w-8 h-8 rounded-full overflow-hidden border border-border/50 dark:border-white/10 shrink-0">
          <Image src={item.image} alt={item.name} fill className="object-cover" />
        </div>
      )}

      {/* Main Info */}
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-1.5 flex-wrap">
          <span className="text-sm font-semibold text-foreground truncate">
            {item.name}
          </span>
          {/* Type tag */}
          <span
            className={cn(
              "text-[10px] font-bold px-1.5 py-0.5 rounded-md",
              cfg.bg,
              cfg.color
            )}
          >
            {cfg.label}
          </span>
          {/* Status badge */}
          <span
            className={cn(
              "text-[10px] font-semibold px-1.5 py-0.5 rounded-md",
              BADGE_STYLES[item.badgeVariant]
            )}
          >
            {item.badge}
          </span>
          {/* Value chip */}
          {item.value && (
            <span className="text-[10px] font-medium text-muted-foreground bg-muted/50 dark:bg-white/5 border border-border/50 px-1.5 py-0.5 rounded-md">
              {item.value}
            </span>
          )}
        </div>
        <p className="text-[11px] text-muted-foreground truncate mt-0.5">
          {item.subtitle}
        </p>
      </div>

      {/* Expiry + Actions */}
      <div className="flex items-center gap-2 shrink-0">
        {/* Expiry Info */}
        <div className="text-right hidden sm:block min-w-[80px]">
          <div
            className={cn(
              "flex items-center justify-end gap-1 text-[10px] font-semibold",
              isExpired
                ? "text-red-500 dark:text-red-400"
                : isExpiringSoon
                ? "text-amber-500 dark:text-amber-400"
                : "text-muted-foreground"
            )}
          >
            {(isExpired || isExpiringSoon) && (
              <AlertTriangle size={10} className="shrink-0" />
            )}
            <span>
              {isExpired
                ? "Expired"
                : daysLeft === 1
                ? "1 day left"
                : `${daysLeft} days left`}
            </span>
          </div>
          <div className="text-[10px] text-muted-foreground mt-0.5">
            {formatDate(item.deletedAt)}
          </div>
        </div>

        {/* Action Buttons — always visible on mobile, hover-reveal on desktop */}
        <div className="flex items-center gap-0.5 opacity-100 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity duration-150">
          <button
            onClick={() => onRestore(item.id)}
            title="Restore"
            className="p-2 rounded-lg text-muted-foreground hover:text-emerald-600 dark:hover:text-emerald-400 hover:bg-emerald-50 dark:hover:bg-emerald-950/20 transition-colors cursor-pointer"
          >
            <RotateCcw size={14} />
          </button>
          <button
            onClick={() => onDelete(item.id)}
            title="Delete permanently"
            className="p-2 rounded-lg text-muted-foreground hover:text-red-600 dark:hover:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/20 transition-colors cursor-pointer"
          >
            <Trash2 size={14} />
          </button>
        </div>
      </div>
    </div>
  );
};

export default TrashItemCard;
