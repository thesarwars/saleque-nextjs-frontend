"use client";

import React from "react";
import Link from "next/link";
import { X } from "lucide-react";
import { NotificationList } from "./NotificationList";
import type { Notification } from "@/lib/notification/types";

interface NotificationDropdownProps {
  isOpen: boolean;
  onClose: () => void;
  notifications: Notification[];
  onItemClick: (id: string) => void;
}

export const NotificationDropdown = ({
  isOpen,
  onClose,
  notifications,
  onItemClick,
}: NotificationDropdownProps) => {
  if (!isOpen) return null;

  return (
    <>
      {/* Backdrop for closing */}
      <div className="fixed inset-0 z-40" onClick={onClose} />

      <div className="absolute right-0 top-full mt-2 w-[380px] bg-white dark:bg-[#040404] border border-border/80 dark:border-white/10 rounded-xl shadow-2xl z-50 overflow-hidden animate-in fade-in zoom-in duration-200">
        {/* Header */}
        <div className="p-4 flex items-center justify-between border-b border-border/60 dark:border-white/5">
          <span className="font-bold text-sm text-foreground dark:text-white">
            Notifications
          </span>
          <button
            onClick={onClose}
            className="text-muted-foreground hover:text-foreground dark:hover:text-white transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Scrollable List Container with fixed height */}
        <div className="max-h-[350px] overflow-y-auto scrollbar-thin">
          <NotificationList
            notifications={notifications}
            maxItems={5}
            onItemClick={onItemClick}
          />
        </div>

        {/* Footer */}
        <div className="p-3 border-t border-border/60 dark:border-white/5 bg-muted/20 dark:bg-white/[0.01] text-center">
          <Link
            href="/notifications"
            onClick={onClose}
            className="inline-block text-xs font-bold text-[#576BFF] hover:text-[#576BFF]/80 transition-colors"
          >
            View All
          </Link>
        </div>
      </div>
    </>
  );
};
