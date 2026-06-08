"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

import { UserAvatar } from "@/components/shared/UserAvatar";
import { getMe } from "@/lib/auth/api";
import { useCachedProfileSnapshot } from "@/lib/auth/useCachedProfile";
import {
  clearUserProfile,
  getClientAccessToken,
  saveUserProfile,
} from "@/lib/auth/userProfile";
import { clearSession } from "@/helpers/sessionHelper";
import Upgrade from "@/public/assets/saleque-icons/Upgrade";
import Gift from "@/public/assets/saleque-icons/Gift";
import Alarm from "@/public/assets/saleque-icons/Alarm";
import Settings from "@/public/assets/saleque-icons/Settings";
import Logout from "@/public/assets/saleque-icons/Logout";

interface ProfileDropdownProps {
  isOpen: boolean;
  onClose: () => void;
}

export const ProfileDropdown = ({ isOpen, onClose }: ProfileDropdownProps) => {
  const cached = useCachedProfileSnapshot();
  const [freshName, setFreshName] = useState<string | null>(null);
  const [freshEmail, setFreshEmail] = useState<string | null>(null);
  const [loggingOut, setLoggingOut] = useState(false);

  useEffect(() => {
    if (!isOpen) return;

    const token = getClientAccessToken();
    if (!token) return;

    let cancelled = false;

    getMe(token)
      .then((me) => {
        if (cancelled) return;
        saveUserProfile(me);
        setFreshName(me.full_name);
        setFreshEmail(me.email);
      })
      .catch(() => {
        /* Keep cached values from useSyncExternalStore */
      });

    return () => {
      cancelled = true;
    };
  }, [isOpen]);

  const handleLogout = async () => {
    setLoggingOut(true);
    onClose();
    try {
      await clearSession();
    } finally {
      clearUserProfile();
      setFreshName(null);
      setFreshEmail(null);
      setLoggingOut(false);
    }
  };

  if (!isOpen) return null;

  const displayName = freshName ?? cached.name ?? "Account";
  const displayEmail = freshEmail ?? cached.email ?? "";

  return (
    <>
      <div className="fixed inset-0 z-40" onClick={onClose} />

      <div className="absolute right-0 top-full mt-2 w-72 bg-white dark:bg-[#040404] border rounded-xl shadow-2xl z-50 overflow-hidden animate-in fade-in zoom-in duration-200">
        <div className="p-4 flex items-center gap-3 bg-muted/30">
          <UserAvatar
            name={displayName === "Account" ? null : displayName}
            email={displayEmail || null}
            size="lg"
            className="border-2 border-primary/20"
          />
          <div className="flex flex-col gap-0.5 min-w-0">
            <span className="font-semibold text-sm truncate">{displayName}</span>
            {displayEmail ? (
              <span className="text-xs text-muted-foreground italic truncate">
                {displayEmail}
              </span>
            ) : (
              <span className="text-xs text-muted-foreground italic">Not signed in</span>
            )}
          </div>
        </div>

        <div className="p-2 space-y-0.5">
          <button
            type="button"
            className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg hover:bg-muted dark:hover:bg-[#111111] transition-colors group"
          >
            <Upgrade className="w-5 h-5 font-bold" />
            <span className="text-sm font-semibold bg-gradient-to-r from-[#FF5E15] via-[#F42AA4] to-[#576BFF] bg-clip-text text-transparent">
              Upgrade
            </span>
          </button>

          <Link
            href="/refer"
            onClick={onClose}
            className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg hover:bg-muted dark:hover:bg-[#111111] transition-colors group"
          >
            <Gift className="w-5 h-5 text-muted-foreground group-hover:text-foreground" />
            <span className="text-sm text-muted-foreground group-hover:text-foreground">
              Refer and Earn
            </span>
          </Link>

          <Link
            href="/reminder"
            onClick={onClose}
            className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg hover:bg-muted dark:hover:bg-[#111111] transition-colors group"
          >
            <Alarm className="w-5 h-5 text-muted-foreground group-hover:text-foreground" />
            <span className="text-sm text-muted-foreground group-hover:text-foreground">
              Reminder
            </span>
          </Link>

          <Link
            href="/settings/profile"
            onClick={onClose}
            className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg hover:bg-muted dark:hover:bg-[#111111] transition-colors group"
          >
            <Settings className="w-5 h-5 text-muted-foreground group-hover:text-foreground" />
            <span className="text-sm text-muted-foreground group-hover:text-foreground">
              Settings
            </span>
          </Link>

          <hr className="my-2 border-muted" />

          <button
            type="button"
            disabled={loggingOut}
            onClick={handleLogout}
            className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg hover:bg-muted dark:hover:bg-[#111111] transition-colors group disabled:opacity-60"
          >
            <Logout className="w-5 h-5 text-muted-foreground group-hover:text-foreground" />
            <span className="text-sm text-muted-foreground group-hover:text-foreground">
              {loggingOut ? "Signing out…" : "Logout"}
            </span>
          </button>
        </div>
      </div>
    </>
  );
};
