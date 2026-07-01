import type { ChannelMapEntry } from "@/lib/integration/types";

// ─── Slack-dispatchable event kinds ───────────────────────────────────────────

/**
 * The three event kinds that can trigger a Slack notification.
 *
 * These match the backend fan-out event names consumed by the Slack adapter
 * (EPIC-24 / STORY-075). One channel-map entry per event kind.
 */
export type SlackEventKind =
  | "deal.stage_changed"
  | "deal.won"
  | "deal.lost";

/**
 * Human-readable labels for each Slack event kind.
 *
 * Used in the channel-map editor UI to label each row.
 */
export const SLACK_EVENT_LABELS: Record<SlackEventKind, string> = {
  "deal.stage_changed": "Deal stage changed",
  "deal.won": "Deal won",
  "deal.lost": "Deal lost",
};

/**
 * Ordered list of all Slack-dispatchable event kinds.
 *
 * Iterate this list to render the channel-map editor rows.
 */
export const SLACK_EVENT_KINDS: SlackEventKind[] = [
  "deal.stage_changed",
  "deal.won",
  "deal.lost",
];

/** Returns the human-readable label for a given Slack event kind. */
export function slackEventLabel(kind: SlackEventKind): string {
  return SLACK_EVENT_LABELS[kind];
}

// ─── Channel-map helpers ──────────────────────────────────────────────────────

/**
 * Build a default channel map with empty entries for every event kind.
 *
 * Used as the initial form state in the channel-map editor when no remote
 * config exists yet.
 */
export function defaultChannelMap(): Record<SlackEventKind, ChannelMapEntry> {
  return Object.fromEntries(
    SLACK_EVENT_KINDS.map((k) => [k, { channel_id: "", channel_name: "" }])
  ) as Record<SlackEventKind, ChannelMapEntry>;
}

/**
 * Merge a remote channel map (partial, from API config) into a fully-populated
 * default map.
 *
 * Event kinds absent from `remoteMap` retain empty `channel_id` / `channel_name`.
 * Unknown keys in `remoteMap` that are not valid `SlackEventKind`s are ignored.
 *
 * @param remoteMap - Raw channel_map from ConfigResponse.config, may be partial.
 * @returns         A map with exactly one entry per SLACK_EVENT_KINDS entry.
 */
export function mergeChannelMap(
  remoteMap: Record<string, ChannelMapEntry>
): Record<SlackEventKind, ChannelMapEntry> {
  const result = defaultChannelMap();
  for (const kind of SLACK_EVENT_KINDS) {
    const remote = remoteMap[kind];
    if (remote && typeof remote.channel_id === "string") {
      result[kind] = {
        channel_id: remote.channel_id,
        channel_name: remote.channel_name ?? "",
      };
    }
  }
  return result;
}

/**
 * Serialise a channel map to a plain JSON-safe object for the PATCH request.
 *
 * Entries with empty `channel_id` are omitted — they represent "not configured"
 * and the backend treats absent keys as unset.
 *
 * @param map - The current channel map from the editor form state.
 * @returns   A record suitable for ConfigPatchRequest.channel_map.
 */
export function serializeChannelMap(
  map: Record<SlackEventKind, ChannelMapEntry>
): Record<string, ChannelMapEntry> {
  const result: Record<string, ChannelMapEntry> = {};
  for (const kind of SLACK_EVENT_KINDS) {
    const entry = map[kind];
    if (entry.channel_id.trim()) {
      result[kind] = {
        channel_id: entry.channel_id.trim(),
        channel_name: entry.channel_name.trim(),
      };
    }
  }
  return result;
}
