"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import EmailIcon from "@/public/assets/saleque-icons/Email";
import BellIcon from "@/public/assets/saleque-icons/NotificationBell";
import PhoneIcon from "@/public/assets/saleque-icons/Call";
import InAppIcon from "@/public/assets/saleque-icons/NotificationBell";
import { Switch } from "@/components/ui/switch";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { cn } from "@/lib/utils";
import {
  AppApiError,
  getPreferences,
  smsOptIn,
  updatePreference,
} from "@/lib/notification/api";
import { subscribeToPush, unsubscribeFromPush } from "@/lib/realtime/push";
import type { NotificationPreference, PreferenceMatrix } from "@/lib/notification/types";

// ─── Constants ────────────────────────────────────────────────────────────────

const TIMEZONES = [
  "UTC",
  "America/New_York",
  "America/Chicago",
  "America/Denver",
  "America/Los_Angeles",
  "America/Anchorage",
  "America/Honolulu",
  "Europe/London",
  "Europe/Paris",
  "Europe/Berlin",
  "Asia/Dubai",
  "Asia/Kolkata",
  "Asia/Bangkok",
  "Asia/Shanghai",
  "Asia/Tokyo",
  "Australia/Sydney",
  "Pacific/Auckland",
];

type Channel = "inApp" | "email" | "sms" | "push";

// ─── Channel header metadata ──────────────────────────────────────────────────

const CHANNELS: { key: Channel; label: string; icon: React.ReactNode }[] = [
  {
    key: "inApp",
    label: "In-App",
    icon: <InAppIcon width={16} height={16} className="text-muted-foreground" />,
  },
  {
    key: "email",
    label: "Email",
    icon: <EmailIcon width={16} height={16} className="text-muted-foreground" />,
  },
  {
    key: "sms",
    label: "SMS",
    icon: <PhoneIcon width={16} height={16} className="text-muted-foreground" />,
  },
  {
    key: "push",
    label: "Push",
    icon: <BellIcon width={16} height={16} className="text-muted-foreground" />,
  },
];

// ─── TCPA consent modal ───────────────────────────────────────────────────────

interface SmsConsentModalProps {
  open: boolean;
  onConfirm: () => void;
  onCancel: () => void;
  loading: boolean;
}

function SmsConsentModal({ open, onConfirm, onCancel, loading }: SmsConsentModalProps) {
  return (
    <Dialog open={open} onOpenChange={(v) => !v && onCancel()}>
      <DialogContent className="max-w-md dark:bg-[#111111]">
        <DialogHeader>
          <DialogTitle>Enable SMS Notifications</DialogTitle>
          <DialogDescription>
            By enabling SMS you agree to receive text messages from Saleque. Message &amp; data
            rates may apply. You can reply STOP at any time to opt out.
          </DialogDescription>
        </DialogHeader>
        <p className="text-xs text-muted-foreground">
          Standard messaging rates apply. You may receive up to a few messages per day. Your
          carrier&apos;s rates apply. For help, reply HELP.
        </p>
        <DialogFooter>
          <Button variant="outline" onClick={onCancel} disabled={loading}>
            Cancel
          </Button>
          <Button
            onClick={onConfirm}
            disabled={loading}
            className="bg-[#f8a982] hover:bg-[#f8a982]/90 text-black font-semibold"
          >
            {loading ? "Confirming..." : "I Agree — Enable SMS"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

// ─── Individual preference row ────────────────────────────────────────────────

interface PreferenceRowProps {
  pref: NotificationPreference;
  /** Called when a toggle changes. Push is always blocked here. */
  onChannelToggle: (eventKind: string, channel: Channel, next: boolean) => void;
}

function PreferenceRow({ pref, onChannelToggle }: PreferenceRowProps) {
  const dimmed = !pref.producesNotifications;

  return (
    <div
      className={cn(
        "grid grid-cols-[1fr_repeat(4,56px)] items-center gap-2 px-4 py-3 border-b border-border/50 dark:border-white/5 last:border-0",
        dimmed && "opacity-60"
      )}
    >
      {/* Event label */}
      <div className="flex flex-col min-w-0">
        <span className="text-sm font-medium text-foreground dark:text-white truncate">
          {pref.label}
        </span>
        {dimmed && (
          <span className="text-xs text-muted-foreground mt-0.5">coming soon</span>
        )}
      </div>

      {/* in_app */}
      <div className="flex justify-center">
        <Switch
          checked={pref.inApp}
          onCheckedChange={(next) => onChannelToggle(pref.eventKind, "inApp", next)}
          aria-label={`In-App notifications for ${pref.label}`}
          className="data-[state=checked]:bg-[#f8a982] [&_[data-slot=switch-thumb]]:bg-white dark:[&_[data-slot=switch-thumb]]:bg-white"
        />
      </div>

      {/* email */}
      <div className="flex justify-center">
        <Switch
          checked={pref.email}
          onCheckedChange={(next) => onChannelToggle(pref.eventKind, "email", next)}
          aria-label={`Email notifications for ${pref.label}`}
          className="data-[state=checked]:bg-[#f8a982] [&_[data-slot=switch-thumb]]:bg-white dark:[&_[data-slot=switch-thumb]]:bg-white"
        />
      </div>

      {/* sms */}
      <div className="flex justify-center">
        <Switch
          checked={pref.sms}
          onCheckedChange={(next) => onChannelToggle(pref.eventKind, "sms", next)}
          aria-label={`SMS notifications for ${pref.label}`}
          className="data-[state=checked]:bg-[#f8a982] [&_[data-slot=switch-thumb]]:bg-white dark:[&_[data-slot=switch-thumb]]:bg-white"
        />
      </div>

      {/* push (EPIC-26 / STORY-070) — enabled when VAPID is configured */}
      <div
        className="flex justify-center"
        title={
          pref.pushAvailable
            ? "Push notifications"
            : "Push notifications unavailable"
        }
      >
        <Switch
          checked={pref.push}
          disabled={!pref.pushAvailable}
          onCheckedChange={(next) => onChannelToggle(pref.eventKind, "push", next)}
          aria-label={`Push notifications for ${pref.label}`}
          className="data-[state=checked]:bg-[#f8a982] [&_[data-slot=switch-thumb]]:bg-white dark:[&_[data-slot=switch-thumb]]:bg-white"
        />
      </div>
    </div>
  );
}

// ─── Quiet-hours block (global, applied to all event rows on save) ────────────
// Design decision: the original mock had no per-row quiet-hours UI; instead it
// had channel-level sections. We keep a single global quiet-hours block and
// apply any change to ALL rows that have quiet_hours_start/end fields (i.e. the
// entire preference list). This matches the backend's per-row schema while
// presenting a simpler UX: one global schedule.

interface QuietHoursBlockProps {
  quietStart: string;
  quietEnd: string;
  timezone: string;
  saving: boolean;
  onSave: (start: string, end: string, tz: string) => void;
}

function QuietHoursBlock({
  quietStart,
  quietEnd,
  timezone,
  saving,
  onSave,
}: QuietHoursBlockProps) {
  // Use refs for local edits; the component is remounted (via key) when
  // the parent's initial data arrives, so we don't need sync effects.
  const [localStart, setLocalStart] = useState(quietStart);
  const [localEnd, setLocalEnd] = useState(quietEnd);
  const [localTz, setLocalTz] = useState(timezone);

  return (
    <div className="flex flex-col gap-4">
      <div>
        <h3 className="text-lg font-semibold text-foreground dark:text-white">Quiet Hours</h3>
        <p className="text-xs text-muted-foreground mt-1">
          During these hours all notification channels will be suppressed globally.
        </p>
      </div>
      <div className="bg-white dark:bg-[#111111] border border-border/50 dark:border-white/10 rounded-2xl p-4 shadow-sm flex flex-col sm:flex-row gap-4 items-end">
        <div className="flex flex-col gap-1 flex-1">
          <label
            htmlFor="quiet-start"
            className="text-xs font-medium text-muted-foreground"
          >
            Start
          </label>
          <Input
            id="quiet-start"
            type="time"
            value={localStart}
            onChange={(e) => setLocalStart(e.target.value)}
            className="w-full"
          />
        </div>
        <div className="flex flex-col gap-1 flex-1">
          <label
            htmlFor="quiet-end"
            className="text-xs font-medium text-muted-foreground"
          >
            End
          </label>
          <Input
            id="quiet-end"
            type="time"
            value={localEnd}
            onChange={(e) => setLocalEnd(e.target.value)}
            className="w-full"
          />
        </div>
        <div className="flex flex-col gap-1 flex-1">
          <label
            htmlFor="quiet-tz"
            className="text-xs font-medium text-muted-foreground"
          >
            Timezone
          </label>
          <Select value={localTz} onValueChange={setLocalTz}>
            <SelectTrigger id="quiet-tz" className="w-full">
              <SelectValue placeholder="Select timezone" />
            </SelectTrigger>
            <SelectContent>
              {TIMEZONES.map((tz) => (
                <SelectItem key={tz} value={tz}>
                  {tz}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <Button
          onClick={() => onSave(localStart, localEnd, localTz)}
          disabled={saving}
          className="bg-[#f8a982] hover:bg-[#f8a982]/90 text-black font-semibold px-6 shrink-0"
        >
          {saving ? "Saving..." : "Apply"}
        </Button>
      </div>
    </div>
  );
}

// ─── Main component ───────────────────────────────────────────────────────────

const ReminderComponent = () => {
  const [matrix, setMatrix] = useState<PreferenceMatrix | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // SMS consent modal state
  const [smsModalOpen, setSmsModalOpen] = useState(false);
  const [smsModalLoading, setSmsModalLoading] = useState(false);
  // Pending SMS toggle that triggered the modal (eventKind → true)
  const pendingSmsToggle = useRef<string | null>(null);

  // Quiet-hours derived from first preference row (global — see design note above)
  const firstPref = matrix?.items[0];
  const [quietSaving, setQuietSaving] = useState(false);

  // ── Load on mount ──────────────────────────────────────────────────────────
  // `loading` starts as `true` (useState(true)) — no need to set it here.
  useEffect(() => {
    let cancelled = false;
    getPreferences()
      .then((data) => {
        if (!cancelled) {
          setMatrix(data);
          setLoading(false);
        }
      })
      .catch((err: unknown) => {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : "Failed to load preferences.");
          setLoading(false);
        }
      });
    return () => {
      cancelled = true;
    };
  }, []);

  // ── Channel toggle handler ─────────────────────────────────────────────────
  const handleChannelToggle = useCallback(
    async (eventKind: string, channel: Channel, next: boolean) => {
      if (!matrix) return;

      // Push (EPIC-26 / STORY-070): enabling requires a browser subscription +
      // notification permission BEFORE persisting; disabling tears the browser
      // subscription down once no event kind still wants push.
      if (channel === "push") {
        const prev = matrix;
        setMatrix((m) =>
          m
            ? {
                ...m,
                items: m.items.map((p) =>
                  p.eventKind === eventKind ? { ...p, push: next } : p
                ),
              }
            : m
        );
        try {
          if (next) {
            await subscribeToPush();
          }
          const updated = await updatePreference(eventKind, { push: next });
          setMatrix((m) =>
            m
              ? {
                  ...m,
                  items: m.items.map((p) =>
                    p.eventKind === eventKind ? updated : p
                  ),
                }
              : m
          );
          if (!next) {
            const stillEnabled = prev.items.some(
              (p) => p.eventKind !== eventKind && p.push
            );
            if (!stillEnabled) await unsubscribeFromPush();
          }
        } catch (err: unknown) {
          setMatrix(prev); // revert (permission denied / unsupported / API error)
          const msg = err instanceof Error ? err.message : "Push update failed";
          console.error(`[Push] ${msg}`);
        }
        return;
      }

      // SMS opt-in gate: opening SMS while smsOptIn === false → show modal
      if (channel === "sms" && next && !matrix.smsOptIn) {
        pendingSmsToggle.current = eventKind;
        setSmsModalOpen(true);
        return;
      }

      // Optimistic update
      const prev = matrix;
      setMatrix((m) => {
        if (!m) return m;
        return {
          ...m,
          items: m.items.map((p) =>
            p.eventKind === eventKind ? { ...p, [channel]: next } : p
          ),
        };
      });

      try {
        const updated = await updatePreference(eventKind, { [channel]: next });
        setMatrix((m) => {
          if (!m) return m;
          return {
            ...m,
            items: m.items.map((p) => (p.eventKind === eventKind ? updated : p)),
          };
        });
      } catch (err: unknown) {
        // Revert optimistic update
        setMatrix(prev);

        // If backend rejects SMS because opt-in is missing, show the modal
        if (
          err instanceof AppApiError &&
          err.code === "E_SMS_OPT_IN_REQUIRED" &&
          channel === "sms"
        ) {
          pendingSmsToggle.current = eventKind;
          setSmsModalOpen(true);
          return;
        }
        const msg = err instanceof Error ? err.message : "Update failed";
        // Surface error non-intrusively via console (toast system can be wired later)
        console.error(`[Preferences] ${msg}`);
      }
    },
    [matrix]
  );

  // ── SMS consent flow ───────────────────────────────────────────────────────
  const handleSmsConsentConfirm = useCallback(async () => {
    if (!matrix) return;
    setSmsModalLoading(true);
    try {
      await smsOptIn();
      // Update local smsOptIn flag
      setMatrix((m) => (m ? { ...m, smsOptIn: true } : m));

      // Now apply the pending SMS toggle
      const eventKind = pendingSmsToggle.current;
      if (eventKind) {
        // Optimistic + server update for the pending toggle
        setMatrix((m) => {
          if (!m) return m;
          return {
            ...m,
            items: m.items.map((p) =>
              p.eventKind === eventKind ? { ...p, sms: true } : p
            ),
          };
        });
        try {
          const updated = await updatePreference(eventKind, { sms: true });
          setMatrix((m) => {
            if (!m) return m;
            return {
              ...m,
              items: m.items.map((p) => (p.eventKind === eventKind ? updated : p)),
            };
          });
        } catch {
          // Revert just the row
          setMatrix((m) => {
            if (!m) return m;
            return {
              ...m,
              items: m.items.map((p) =>
                p.eventKind === eventKind ? { ...p, sms: false } : p
              ),
            };
          });
        }
      }
    } catch (err: unknown) {
      console.error("[SMS opt-in]", err instanceof Error ? err.message : err);
    } finally {
      setSmsModalLoading(false);
      setSmsModalOpen(false);
      pendingSmsToggle.current = null;
    }
  }, [matrix]);

  const handleSmsConsentCancel = useCallback(() => {
    setSmsModalOpen(false);
    pendingSmsToggle.current = null;
  }, []);

  // ── SMS opt-out: toggling SMS off for ALL rows where sms was true ──────────
  // (This is triggered only if the user turns off a specific row SMS toggle,
  //  not a global opt-out. We only call smsOptOut when the user explicitly
  //  opts out via a dedicated control — not exposed in the current design.)

  // ── Quiet hours apply ──────────────────────────────────────────────────────
  const handleQuietHoursSave = useCallback(
    async (start: string, end: string, tz: string) => {
      if (!matrix) return;
      setQuietSaving(true);
      // Apply quiet hours to every preference row (global schedule pattern)
      const results = await Promise.allSettled(
        matrix.items.map((p) =>
          updatePreference(p.eventKind, {
            quietHoursStart: start || null,
            quietHoursEnd: end || null,
            timezone: tz,
          })
        )
      );
      // Update local state with whatever succeeded
      setMatrix((m) => {
        if (!m) return m;
        const updatedItems = m.items.map((p, i) => {
          const r = results[i];
          return r.status === "fulfilled" ? r.value : p;
        });
        return { ...m, items: updatedItems };
      });
      setQuietSaving(false);
    },
    [matrix]
  );

  // ── Render ─────────────────────────────────────────────────────────────────

  if (loading) {
    return (
      <div className="flex flex-col gap-10 max-w-4xl pb-10 animate-in fade-in duration-300">
        <div className="flex flex-col gap-2">
          <h2 className="text-xl sm:text-2xl font-bold text-foreground dark:text-white tracking-tight">
            Reminder
          </h2>
          <p className="text-sm text-muted-foreground">Loading notification preferences…</p>
        </div>
        <div className="h-40 rounded-2xl bg-muted/40 animate-pulse" />
      </div>
    );
  }

  if (error || !matrix) {
    return (
      <div className="flex flex-col gap-10 max-w-4xl pb-10">
        <div className="flex flex-col gap-2">
          <h2 className="text-xl sm:text-2xl font-bold text-foreground dark:text-white tracking-tight">
            Reminder
          </h2>
          <p className="text-sm text-destructive">{error ?? "Something went wrong."}</p>
        </div>
      </div>
    );
  }

  // Derive global quiet hours from first row (they share the same schedule)
  const defaultQS = firstPref?.quietHoursStart ?? "";
  const defaultQE = firstPref?.quietHoursEnd ?? "";
  const defaultTz = firstPref?.timezone ?? "UTC";

  return (
    <>
      <SmsConsentModal
        open={smsModalOpen}
        onConfirm={handleSmsConsentConfirm}
        onCancel={handleSmsConsentCancel}
        loading={smsModalLoading}
      />

      <div className="flex flex-col gap-10 max-w-4xl pb-10 animate-in fade-in slide-in-from-bottom-4 duration-700">
        {/* Page header */}
        <div className="flex flex-col gap-2">
          <h2 className="text-xl sm:text-2xl font-bold text-foreground dark:text-white tracking-tight">
            Reminder
          </h2>
          <p className="text-sm text-muted-foreground">
            Manage how you receive alerts and notifications.
          </p>
        </div>

        {/* SMS opt-in global status banner */}
        {!matrix.smsOptIn && (
          <div className="flex items-center justify-between gap-4 rounded-xl border border-amber-400/30 bg-amber-50/60 dark:bg-amber-900/10 px-4 py-3">
            <div className="flex flex-col gap-0.5">
              <span className="text-sm font-medium text-amber-800 dark:text-amber-300">
                SMS not opted in
              </span>
              <span className="text-xs text-amber-700 dark:text-amber-400">
                Enable any SMS toggle below to complete TCPA consent and activate SMS notifications.
              </span>
            </div>
          </div>
        )}

        {/* Preference matrix */}
        <div className="flex flex-col gap-4">
          <h3 className="text-lg font-semibold text-foreground dark:text-white px-2">
            Notification Channels
          </h3>
          <div className="bg-white dark:bg-[#111111] border border-border/50 dark:border-white/10 rounded-2xl overflow-hidden shadow-sm">
            {/* Column headers */}
            <div className="grid grid-cols-[1fr_repeat(4,56px)] items-center gap-2 px-4 py-2 border-b border-border/50 dark:border-white/5 bg-muted/30 dark:bg-white/[0.02]">
              <span className="text-xs font-medium text-muted-foreground">Event</span>
              {CHANNELS.map((ch) => (
                <div
                  key={ch.key}
                  className="flex flex-col items-center gap-1"
                  title={ch.label}
                >
                  {ch.icon}
                  <span className="text-[10px] text-muted-foreground">{ch.label}</span>
                </div>
              ))}
            </div>

            {/* Rows */}
            {matrix.items.map((pref) => (
              <PreferenceRow
                key={pref.eventKind}
                pref={pref}
                onChannelToggle={handleChannelToggle}
              />
            ))}
          </div>
        </div>

        {/* Quiet hours — keyed so it remounts with fresh defaults after load */}
        <QuietHoursBlock
          key={`${defaultQS}-${defaultQE}-${defaultTz}`}
          quietStart={defaultQS}
          quietEnd={defaultQE}
          timezone={defaultTz}
          saving={quietSaving}
          onSave={handleQuietHoursSave}
        />
      </div>
    </>
  );
};

export default ReminderComponent;
