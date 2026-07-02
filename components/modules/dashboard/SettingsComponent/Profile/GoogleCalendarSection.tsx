"use client";

import React, { useCallback, useEffect, useState } from "react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";

import { connectCalendar, disconnectCalendar, getCalendarStatus, AppApiError } from "@/lib/calendar/api";
import type { CalendarStatusResponse } from "@/lib/calendar/types";
import { parseGoogleCalendarQueryParam, stripGoogleCalendarQueryParam } from "@/lib/calendar/events";

// ─── Google logo (mirrors IntegrationCardView's GoogleLogo) ──────────────────

function GoogleLogo() {
  return (
    <div className="w-10 h-10 rounded-lg bg-white border border-border/50 flex items-center justify-center shrink-0">
      <svg className="w-5 h-5" viewBox="0 0 24 24" aria-hidden="true">
        <path
          d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
          fill="#4285F4"
        />
        <path
          d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
          fill="#34A853"
        />
        <path
          d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
          fill="#FBBC05"
        />
        <path
          d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
          fill="#EA4335"
        />
      </svg>
    </div>
  );
}

// ─── GoogleCalendarSection ─────────────────────────────────────────────────────

/**
 * "Connect Google Calendar" section for /settings/profile (EPIC-19 / STORY-072).
 *
 * - Fetches connection status via GET /calendar/status on mount.
 * - Reads `?google=connected|error` on mount (set by the OAuth callback
 *   redirect) and shows a toast, then strips the param from the URL.
 * - Connect redirects the browser to the returned `auth_url`.
 * - Disconnect calls POST /calendar/google/disconnect and refreshes status.
 * - Graceful degraded state: a 422 (`E_NOT_AVAILABLE`) from either
 *   GET /calendar/status or POST /calendar/google/connect means Google
 *   Calendar sync is not configured for this deployment — rendered as a
 *   "not available yet" state (mirrors how the Integrations page treats
 *   Google as `coming_soon` / Stripe as not-connectable) rather than an error.
 */
export default function GoogleCalendarSection() {
  const [loading, setLoading] = useState(true);
  const [notAvailable, setNotAvailable] = useState(false);
  const [status, setStatus] = useState<CalendarStatusResponse | null>(null);
  const [connecting, setConnecting] = useState(false);
  const [disconnecting, setDisconnecting] = useState(false);

  // ── ?google=connected|error toast on mount ────────────────────────────────

  useEffect(() => {
    if (typeof window === "undefined") return;
    const params = new URLSearchParams(window.location.search);
    const result = parseGoogleCalendarQueryParam(params);

    if (result === "connected") {
      toast.success("Google Calendar connected successfully.");
    } else if (result === "error") {
      toast.error("Google Calendar connection failed. Please try again.");
    }

    if (result) {
      const clean = stripGoogleCalendarQueryParam(new URL(window.location.href));
      window.history.replaceState({}, "", clean.toString());
    }
  }, []);

  // ── Status fetch ────────────────────────────────────────────────────────

  const fetchStatus = useCallback(async () => {
    setLoading(true);
    try {
      const res = await getCalendarStatus();
      setStatus(res);
      setNotAvailable(false);
    } catch (err: unknown) {
      if (err instanceof AppApiError && err.status === 422) {
        // Degraded — Google Calendar sync is not configured. Not an error.
        setNotAvailable(true);
      } else if (err instanceof AppApiError) {
        toast.error(err.message);
      } else {
        toast.error("Failed to load Google Calendar status.");
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void fetchStatus();
  }, [fetchStatus]);

  // ── Connect / disconnect handlers ──────────────────────────────────────────

  async function handleConnect() {
    setConnecting(true);
    try {
      const result = await connectCalendar();
      window.location.href = result.auth_url;
    } catch (err: unknown) {
      if (err instanceof AppApiError && err.status === 422) {
        setNotAvailable(true);
      } else if (err instanceof AppApiError) {
        toast.error(err.message);
      } else {
        toast.error("Failed to connect Google Calendar.");
      }
      setConnecting(false);
    }
  }

  async function handleDisconnect() {
    const confirmed = window.confirm(
      "Disconnect Google Calendar? This will stop task/event sync."
    );
    if (!confirmed) return;
    setDisconnecting(true);
    try {
      await disconnectCalendar();
      toast.success("Google Calendar disconnected.");
      await fetchStatus();
    } catch (err: unknown) {
      if (err instanceof AppApiError) {
        toast.error(err.message);
      } else {
        toast.error("Failed to disconnect Google Calendar.");
      }
    } finally {
      setDisconnecting(false);
    }
  }

  // ── Render ─────────────────────────────────────────────────────────────────

  const isConnected = status?.connected === true;

  return (
    <section className="space-y-6 pb-6">
      <div className="flex flex-col gap-1">
        <h3 className="text-[14px] font-bold text-foreground dark:text-white uppercase tracking-widest leading-none">
          Google Calendar
        </h3>
        <p className="text-sm text-muted-foreground mt-2">
          Two-way sync between your tasks (with a due date) and your primary Google Calendar.
        </p>
      </div>

      {loading ? (
        <Skeleton className="h-20 rounded-xl" />
      ) : notAvailable ? (
        <div className="flex items-center gap-3 rounded-xl border border-border/50 dark:border-white/10 bg-muted/30 dark:bg-white/5 px-5 py-4">
          <GoogleLogo />
          <div className="flex-1 min-w-0">
            <p className="text-sm font-semibold text-foreground dark:text-white">Google Calendar sync</p>
            <p className="text-xs text-muted-foreground mt-0.5">
              Not available yet. This workspace has not configured Google Calendar sync.
            </p>
          </div>
        </div>
      ) : (
        <div
          className={cn(
            "flex items-center gap-3 rounded-xl border border-border/50 dark:border-white/10 bg-white dark:bg-[#111111] px-5 py-4"
          )}
        >
          <GoogleLogo />
          <div className="flex-1 min-w-0">
            <p className="text-sm font-semibold text-foreground dark:text-white">
              {isConnected ? "Google Calendar connected" : "Connect Google Calendar"}
            </p>
            <p className="text-xs text-muted-foreground mt-0.5">
              {isConnected
                ? status?.last_synced_at
                  ? `Last synced ${new Date(status.last_synced_at).toLocaleString()}.`
                  : "Connected. Waiting for the first sync."
                : "Sync tasks with due dates to your primary Google Calendar."}
            </p>
            {isConnected && status?.status === "error" && status?.last_error && (
              <p className="text-xs text-rose-600 dark:text-rose-400 mt-1">{status.last_error}</p>
            )}
          </div>
          {isConnected ? (
            <Button
              variant="outline"
              size="sm"
              onClick={() => void handleDisconnect()}
              disabled={disconnecting}
              className="text-rose-600 border-rose-200 hover:bg-rose-50 dark:border-rose-900/40 dark:hover:bg-rose-950/20 shrink-0"
            >
              {disconnecting ? "Disconnecting…" : "Disconnect"}
            </Button>
          ) : (
            <Button
              size="sm"
              onClick={() => void handleConnect()}
              disabled={connecting}
              className="bg-foreground text-background dark:bg-white dark:text-black hover:opacity-90 shrink-0"
            >
              {connecting ? "Connecting…" : "Connect Google Calendar"}
            </Button>
          )}
        </div>
      )}

      <hr className="mt-6 border-border/50 dark:border-white/5" />
    </section>
  );
}
