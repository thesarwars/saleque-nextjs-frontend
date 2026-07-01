"use client";

import React, { useCallback, useEffect, useState } from "react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { Can } from "@/components/shared/Can";

import {
  getIntegrationConfig,
  patchIntegrationConfig,
  AppApiError,
} from "@/lib/integration/api";
import type { ChannelMapEntry, SlackConfig } from "@/lib/integration/types";
import {
  SLACK_EVENT_KINDS,
  slackEventLabel,
  mergeChannelMap,
  serializeChannelMap,
  defaultChannelMap,
  type SlackEventKind,
} from "@/lib/integration/events";

interface Props {
  /** Whether the Slack integration is currently connected. */
  connected: boolean;
}

// ─── Slack Channel-Map Editor ─────────────────────────────────────────────────

/**
 * Configuration panel for the Slack integration.
 *
 * When disconnected: shows a prompt to connect first.
 * When connected: fetches the current channel_map from the API and
 * renders an editable row per event kind. Saves via PATCH.
 */
export default function SlackConfigPanel({ connected }: Props) {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [channelMap, setChannelMap] = useState<
    Record<SlackEventKind, ChannelMapEntry>
  >(defaultChannelMap);

  const fetchConfig = useCallback(async () => {
    if (!connected) {
      setLoading(false);
      return;
    }
    setLoading(true);
    try {
      const res = await getIntegrationConfig("slack");
      const cfg = res.config as Partial<SlackConfig>;
      setChannelMap(mergeChannelMap(cfg.channel_map ?? {}));
    } catch (err: unknown) {
      if (err instanceof AppApiError) {
        toast.error(err.message);
      } else {
        toast.error("Failed to load Slack configuration.");
      }
    } finally {
      setLoading(false);
    }
  }, [connected]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void fetchConfig();
  }, [fetchConfig]);

  async function handleSave() {
    setSaving(true);
    try {
      await patchIntegrationConfig("slack", {
        channel_map: serializeChannelMap(channelMap),
      });
      toast.success("Slack channel mapping saved.");
    } catch (err: unknown) {
      if (err instanceof AppApiError) {
        toast.error(err.message);
      } else {
        toast.error("Failed to save Slack configuration.");
      }
    } finally {
      setSaving(false);
    }
  }

  function handleFieldChange(
    eventKind: SlackEventKind,
    field: keyof ChannelMapEntry,
    value: string
  ) {
    setChannelMap((prev) => ({
      ...prev,
      [eventKind]: { ...prev[eventKind], [field]: value },
    }));
  }

  // ── Not connected ──────────────────────────────────────────────────────────

  if (!connected) {
    return (
      <p className="text-xs text-muted-foreground italic">
        Connect Slack above to configure channel mappings.
      </p>
    );
  }

  // ── Loading ────────────────────────────────────────────────────────────────

  if (loading) {
    return (
      <div className="flex flex-col gap-3">
        <Skeleton className="h-4 w-36 rounded" />
        {SLACK_EVENT_KINDS.map((k) => (
          <Skeleton key={k} className="h-8 w-full rounded-lg" />
        ))}
      </div>
    );
  }

  // ── Editor ─────────────────────────────────────────────────────────────────

  return (
    <div className="flex flex-col gap-4">
      <div>
        <p className="text-xs font-semibold text-foreground uppercase tracking-wider mb-1">
          Channel mapping
        </p>
        <p className="text-xs text-muted-foreground">
          Choose which Slack channel receives each event notification. Leave
          blank to skip that event.
        </p>
      </div>

      <div className="flex flex-col gap-4">
        {SLACK_EVENT_KINDS.map((eventKind) => (
          <div key={eventKind} className="flex flex-col gap-1.5">
            <label className="text-xs font-medium text-foreground">
              {slackEventLabel(eventKind)}
            </label>
            <div className="flex gap-2">
              <Input
                placeholder="Channel ID (e.g. C0123456789)"
                value={channelMap[eventKind].channel_id}
                onChange={(e) =>
                  handleFieldChange(eventKind, "channel_id", e.target.value)
                }
                className="h-8 text-xs"
                aria-label={`${slackEventLabel(eventKind)} channel ID`}
              />
              <Input
                placeholder="Channel name (e.g. #sales)"
                value={channelMap[eventKind].channel_name}
                onChange={(e) =>
                  handleFieldChange(eventKind, "channel_name", e.target.value)
                }
                className="h-8 text-xs"
                aria-label={`${slackEventLabel(eventKind)} channel name`}
              />
            </div>
          </div>
        ))}
      </div>

      <Can perm="manage:integration:workspace">
        <Button
          size="sm"
          onClick={() => void handleSave()}
          disabled={saving}
          className="self-start bg-foreground text-background dark:bg-white dark:text-black hover:opacity-90"
        >
          {saving ? "Saving…" : "Save mapping"}
        </Button>
      </Can>
    </div>
  );
}
