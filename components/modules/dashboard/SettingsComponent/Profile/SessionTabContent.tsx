"use client";

import { useCallback, useEffect, useState } from "react";
import { toast } from "sonner";

import { listSessions, signOutOtherSessions } from "@/lib/auth/api";
import { authErrorMessage } from "@/lib/auth/messages";
import type { SessionItem } from "@/lib/auth/types";

function formatUserAgent(ua: string | null): string {
  if (!ua) return "Unknown device";
  if (ua.length > 48) return `${ua.slice(0, 48)}…`;
  return ua;
}

function formatWhen(iso: string): string {
  const date = new Date(iso);
  const diff = Date.now() - date.getTime();
  const minutes = Math.floor(diff / 60000);
  if (minutes < 1) return "just now";
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 48) return `${hours}h ago`;
  return date.toLocaleDateString();
}

const SessionTabContent = () => {
  const [sessions, setSessions] = useState<SessionItem[]>([]);
  const [loading, setLoading] = useState(true);

  const loadSessions = useCallback(async () => {
    const match = document.cookie.match(/(?:^|; )accessToken=([^;]*)/);
    const token = match ? decodeURIComponent(match[1]) : null;
    if (!token) {
      setLoading(false);
      return;
    }

    try {
      const res = await listSessions(token);
      setSessions(res.sessions);
    } catch (error) {
      toast.error(authErrorMessage(error));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadSessions();
  }, [loadSessions]);

  const handleSignOutOthers = async () => {
    const match = document.cookie.match(/(?:^|; )accessToken=([^;]*)/);
    const token = match ? decodeURIComponent(match[1]) : null;
    if (!token) return;

    try {
      const res = await signOutOtherSessions(token);
      toast.success(`Signed out ${res.revoked_count} other session(s).`);
      await loadSessions();
    } catch (error) {
      toast.error(authErrorMessage(error));
    }
  };

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-2 duration-500">
      <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h3 className="text-lg md:text-xl font-medium text-foreground dark:text-white">
            Sessions
          </h3>
          <p className="text-muted-foreground text-[13px] mt-1">
            Below are your recent sessions. Revoke access to sign out of other devices.
          </p>
        </div>
        {sessions.length > 1 && (
          <button
            type="button"
            onClick={handleSignOutOthers}
            className="text-sm font-semibold text-[#f8a982] hover:underline shrink-0"
          >
            Sign out other sessions
          </button>
        )}
      </div>

      {/* Desktop / Tablet: Table layout (md+) */}
      <div className="hidden md:flex rounded-xl border border-border/50 dark:border-white/5 bg-white dark:bg-[#10100f] overflow-hidden flex-col min-h-[200px]">
        <div className="flex w-full border-b border-border/50 dark:border-white/5">
          <div className="flex-1 py-4 px-2 text-center text-[13px] font-medium text-muted-foreground/80">
            Device
          </div>
          <div className="flex-1 py-4 px-2 text-center text-[13px] font-medium text-muted-foreground/80 border-l border-border/50 dark:border-white/5">
            IP
          </div>
          <div className="flex-1 py-4 px-2 text-center text-[13px] font-medium text-muted-foreground/80 border-l border-border/50 dark:border-white/5">
            Started
          </div>
          <div className="flex-1 py-4 px-2 text-center text-[13px] font-medium text-muted-foreground/80 border-l border-border/50 dark:border-white/5">
            Status
          </div>
        </div>

        {loading ? (
          <p className="py-10 text-center text-sm text-muted-foreground">Loading sessions…</p>
        ) : sessions.length === 0 ? (
          <p className="py-10 text-center text-sm text-muted-foreground">No sessions found.</p>
        ) : (
          sessions.map((session) => (
            <div
              key={session.id}
              className="flex w-full border-b border-border/50 dark:border-white/5 items-center last:border-b-0"
            >
              <div className="flex-1 py-6 px-4 text-center text-sm text-foreground dark:text-white/90">
                {formatUserAgent(session.user_agent)}
              </div>
              <div className="flex-1 py-6 px-4 text-center text-sm text-foreground dark:text-white/90">
                {session.ip_address ?? "—"}
              </div>
              <div className="flex-1 py-6 px-4 text-center text-sm text-foreground dark:text-white/90">
                {formatWhen(session.created_at)}
              </div>
              <div className="flex-1 py-6 px-4 text-center text-sm text-foreground dark:text-white/90">
                {session.is_current ? "Current session" : "Active"}
              </div>
            </div>
          ))
        )}
      </div>

      {/* Mobile: Stacked card layout (below md) */}
      <div className="md:hidden space-y-4">
        {loading ? (
          <p className="py-10 text-center text-sm text-muted-foreground">Loading sessions…</p>
        ) : sessions.length === 0 ? (
          <p className="py-10 text-center text-sm text-muted-foreground">No sessions found.</p>
        ) : (
          sessions.map((session) => (
            <div
              key={session.id}
              className="rounded-xl border border-border/50 dark:border-white/5 bg-white dark:bg-[#10100f] divide-y divide-border/50 dark:divide-white/5"
            >
              <div className="flex items-center justify-between gap-4 px-4 py-3">
                <span className="text-[13px] font-medium text-muted-foreground/80">Device</span>
                <span className="text-sm text-foreground dark:text-white/90 text-right wrap-break-word">
                  {formatUserAgent(session.user_agent)}
                </span>
              </div>
              <div className="flex items-center justify-between gap-4 px-4 py-3">
                <span className="text-[13px] font-medium text-muted-foreground/80">IP</span>
                <span className="text-sm text-foreground dark:text-white/90 text-right wrap-break-word">
                  {session.ip_address ?? "—"}
                </span>
              </div>
              <div className="flex items-center justify-between gap-4 px-4 py-3">
                <span className="text-[13px] font-medium text-muted-foreground/80">Started</span>
                <span className="text-sm text-foreground dark:text-white/90 text-right wrap-break-word">
                  {formatWhen(session.created_at)}
                </span>
              </div>
              <div className="flex items-center justify-between gap-4 px-4 py-3">
                <span className="text-[13px] font-medium text-muted-foreground/80">Status</span>
                <span className="text-sm font-medium text-foreground dark:text-white/90 text-right wrap-break-word">
                  {session.is_current ? "Current session" : "Active"}
                </span>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default SessionTabContent;
