/**
 * Unit tests for the integration lib layer (EPIC-24 / STORY-075).
 *
 * Self-contained — no external test-runner required. Run with:
 *   pnpm dlx tsx lib/integration/__tests__/integration.test.ts
 *
 * Coverage:
 *  - routes.ts: connectPath / disconnectPath / configPath builders
 *  - events.ts: SLACK_EVENT_LABELS exact mapping, slackEventLabel accessor
 *  - events.ts: SLACK_EVENT_KINDS exact contents and order
 *  - events.ts: defaultChannelMap produces entries for every kind with empty strings
 *  - events.ts: mergeChannelMap — remote entries merged, missing kinds default to ""
 *  - events.ts: mergeChannelMap — unknown keys in remoteMap are ignored
 *  - events.ts: serializeChannelMap — blank channel_id entries are omitted
 *  - events.ts: serializeChannelMap — filled entries are trimmed and included
 *  - badges.ts: statusBadgeConfig — all IntegrationStatus values → correct label
 *  - badges.ts: statusBadgeConfig — degraded overrides status
 */

import {
  connectPath,
  disconnectPath,
  configPath,
  INTEGRATIONS,
} from "@/lib/integration/routes";

import {
  SLACK_EVENT_LABELS,
  SLACK_EVENT_KINDS,
  slackEventLabel,
  defaultChannelMap,
  mergeChannelMap,
  serializeChannelMap,
} from "@/lib/integration/events";

import { statusBadgeConfig } from "@/lib/integration/badges";

// ─── Minimal assertion helpers ────────────────────────────────────────────────

let passed = 0;
let failed = 0;

function assert(condition: boolean, label: string): void {
  if (condition) {
    passed++;
    console.log(`  PASS  ${label}`);
  } else {
    failed++;
    console.error(`  FAIL  ${label}`);
  }
}

function assertEq<T>(a: T, b: T, label: string): void {
  assert(
    a === b,
    `${label} (expected ${JSON.stringify(b)}, got ${JSON.stringify(a)})`
  );
}

function assertIncludes(haystack: string, needle: string, label: string): void {
  assert(
    haystack.includes(needle),
    `${label} (expected "${haystack}" to include "${needle}")`
  );
}

function assertSameMembers(a: string[], b: string[], label: string): void {
  const sa = [...a].sort().join(",");
  const sb = [...b].sort().join(",");
  assert(sa === sb, `${label} (expected [${sb}], got [${sa}])`);
}

// ─── routes.ts ────────────────────────────────────────────────────────────────

console.log("\nroutes.ts — path builders\n");

{
  assertEq(INTEGRATIONS, "/integrations", "INTEGRATIONS constant");
}

{
  assertEq(
    connectPath("slack"),
    "/integrations/slack/connect",
    "connectPath('slack')"
  );
  assertEq(
    connectPath("stripe"),
    "/integrations/stripe/connect",
    "connectPath('stripe')"
  );
  assertEq(
    connectPath("google"),
    "/integrations/google/connect",
    "connectPath('google')"
  );
}

{
  assertEq(
    disconnectPath("slack"),
    "/integrations/slack/disconnect",
    "disconnectPath('slack')"
  );
  assertEq(
    disconnectPath("stripe"),
    "/integrations/stripe/disconnect",
    "disconnectPath('stripe')"
  );
}

{
  assertEq(
    configPath("slack"),
    "/integrations/slack/config",
    "configPath('slack')"
  );
  assertEq(
    configPath("stripe"),
    "/integrations/stripe/config",
    "configPath('stripe')"
  );
}

// No double-slash, no /api/backend prefix, no /api/internal prefix
{
  assert(
    !connectPath("slack").includes("//"),
    "connectPath has no double-slash"
  );
  assert(
    !configPath("stripe").startsWith("/api"),
    "configPath does not start with /api"
  );
  assert(
    !disconnectPath("slack").includes("internal"),
    "disconnectPath has no /internal segment"
  );
}

// ─── events.ts — SLACK_EVENT_LABELS ──────────────────────────────────────────

console.log("\nevents.ts — SLACK_EVENT_LABELS\n");

{
  assertEq(
    SLACK_EVENT_LABELS["deal.stage_changed"],
    "Deal stage changed",
    "deal.stage_changed label"
  );
  assertEq(SLACK_EVENT_LABELS["deal.won"], "Deal won", "deal.won label");
  assertEq(SLACK_EVENT_LABELS["deal.lost"], "Deal lost", "deal.lost label");
}

// ─── events.ts — SLACK_EVENT_KINDS ────────────────────────────────────────────

console.log("\nevents.ts — SLACK_EVENT_KINDS\n");

{
  assertSameMembers(
    SLACK_EVENT_KINDS,
    ["deal.stage_changed", "deal.won", "deal.lost"],
    "SLACK_EVENT_KINDS exact members"
  );
  assertEq(SLACK_EVENT_KINDS.length, 3, "SLACK_EVENT_KINDS length = 3");

  // Order: stage_changed first, won second, lost last
  assertEq(SLACK_EVENT_KINDS[0], "deal.stage_changed", "first kind is stage_changed");
  assertEq(SLACK_EVENT_KINDS[1], "deal.won", "second kind is deal.won");
  assertEq(SLACK_EVENT_KINDS[2], "deal.lost", "third kind is deal.lost");
}

// ─── events.ts — slackEventLabel ──────────────────────────────────────────────

console.log("\nevents.ts — slackEventLabel accessor\n");

{
  assertEq(
    slackEventLabel("deal.stage_changed"),
    "Deal stage changed",
    "slackEventLabel('deal.stage_changed')"
  );
  assertEq(
    slackEventLabel("deal.won"),
    "Deal won",
    "slackEventLabel('deal.won')"
  );
  assertEq(
    slackEventLabel("deal.lost"),
    "Deal lost",
    "slackEventLabel('deal.lost')"
  );
  // Accessor must return same ref as the label map
  assert(
    slackEventLabel("deal.won") === SLACK_EVENT_LABELS["deal.won"],
    "slackEventLabel returns same value as SLACK_EVENT_LABELS lookup"
  );
}

// ─── events.ts — defaultChannelMap ────────────────────────────────────────────

console.log("\nevents.ts — defaultChannelMap\n");

{
  const dm = defaultChannelMap();

  // Has exactly one key per event kind
  assertSameMembers(
    Object.keys(dm),
    SLACK_EVENT_KINDS,
    "defaultChannelMap keys match SLACK_EVENT_KINDS"
  );

  // All entries start empty
  for (const kind of SLACK_EVENT_KINDS) {
    assertEq(dm[kind].channel_id, "", `defaultChannelMap[${kind}].channel_id = ""`);
    assertEq(
      dm[kind].channel_name,
      "",
      `defaultChannelMap[${kind}].channel_name = ""`
    );
  }
}

// ─── events.ts — mergeChannelMap ──────────────────────────────────────────────

console.log("\nevents.ts — mergeChannelMap\n");

{
  // Empty remote map → defaults preserved
  const result = mergeChannelMap({});
  for (const kind of SLACK_EVENT_KINDS) {
    assertEq(
      result[kind].channel_id,
      "",
      `mergeChannelMap({}) — ${kind}.channel_id empty`
    );
  }
}

{
  // Partial remote map: only one event mapped
  const result = mergeChannelMap({
    "deal.won": { channel_id: "C999", channel_name: "#wins" },
  });
  assertEq(
    result["deal.won"].channel_id,
    "C999",
    "deal.won.channel_id = C999"
  );
  assertEq(
    result["deal.won"].channel_name,
    "#wins",
    "deal.won.channel_name = #wins"
  );
  // Other kinds remain empty
  assertEq(
    result["deal.stage_changed"].channel_id,
    "",
    "stage_changed.channel_id still empty after partial merge"
  );
  assertEq(
    result["deal.lost"].channel_id,
    "",
    "deal.lost.channel_id still empty after partial merge"
  );
}

{
  // Full remote map
  const result = mergeChannelMap({
    "deal.stage_changed": { channel_id: "C001", channel_name: "#pipeline" },
    "deal.won": { channel_id: "C002", channel_name: "#wins" },
    "deal.lost": { channel_id: "C003", channel_name: "#losses" },
  });
  assertEq(result["deal.stage_changed"].channel_id, "C001", "stage_changed.channel_id");
  assertEq(result["deal.won"].channel_name, "#wins", "won.channel_name");
  assertEq(result["deal.lost"].channel_id, "C003", "lost.channel_id");
}

{
  // Unknown keys in remoteMap are ignored (result has only SLACK_EVENT_KINDS keys)
  const result = mergeChannelMap({
    "deal.won": { channel_id: "C1", channel_name: "#ok" },
    "unknown.event": { channel_id: "X1", channel_name: "#bad" },
  } as Record<string, { channel_id: string; channel_name: string }>);

  assert(
    !("unknown.event" in result),
    "mergeChannelMap ignores unknown event kind keys"
  );
  assertEq(result["deal.won"].channel_id, "C1", "known key merged correctly");
}

{
  // channel_name fallback when missing from remote entry
  const result = mergeChannelMap({
    "deal.won": { channel_id: "C5", channel_name: "" },
  });
  assertEq(result["deal.won"].channel_name, "", "empty channel_name preserved");
}

// ─── events.ts — serializeChannelMap ─────────────────────────────────────────

console.log("\nevents.ts — serializeChannelMap\n");

{
  // Empty map → empty output (all channel_ids blank)
  const result = serializeChannelMap(defaultChannelMap());
  assertEq(
    Object.keys(result).length,
    0,
    "serializeChannelMap(empty) → {} (blank channel_ids omitted)"
  );
}

{
  // Only entries with non-blank channel_id are included
  const input = defaultChannelMap();
  input["deal.won"] = { channel_id: "  C1  ", channel_name: "  #wins  " };
  // stage_changed and lost remain blank

  const result = serializeChannelMap(input);
  assertEq(Object.keys(result).length, 1, "only 1 non-blank entry serialized");
  assertEq(result["deal.won"]?.channel_id, "C1", "channel_id trimmed");
  assertEq(result["deal.won"]?.channel_name, "#wins", "channel_name trimmed");
  assert(!("deal.stage_changed" in result), "blank stage_changed omitted");
  assert(!("deal.lost" in result), "blank deal.lost omitted");
}

{
  // All entries filled
  const input = defaultChannelMap();
  input["deal.stage_changed"] = { channel_id: "C10", channel_name: "#pipeline" };
  input["deal.won"] = { channel_id: "C11", channel_name: "#wins" };
  input["deal.lost"] = { channel_id: "C12", channel_name: "#losses" };

  const result = serializeChannelMap(input);
  assertEq(Object.keys(result).length, 3, "all 3 entries serialized");
  assertEq(result["deal.stage_changed"]?.channel_id, "C10", "stage_changed serialized");
  assertEq(result["deal.lost"]?.channel_name, "#losses", "lost.channel_name serialized");
}

// ─── badges.ts — statusBadgeConfig ───────────────────────────────────────────

console.log("\nbadges.ts — statusBadgeConfig\n");

{
  const badge = statusBadgeConfig("connected", false);
  assertEq(badge.label, "Connected", "connected label");
  assertIncludes(badge.className, "emerald", "connected uses emerald color");
}

{
  const badge = statusBadgeConfig("disconnected", false);
  assertEq(badge.label, "Disconnected", "disconnected label");
  // Should NOT use a strong color (should be muted/neutral)
  assert(
    badge.className.includes("muted") || badge.className.includes("gray"),
    "disconnected uses muted/neutral color"
  );
}

{
  const badge = statusBadgeConfig("error", false);
  assertEq(badge.label, "Error", "error label");
  assertIncludes(badge.className, "rose", "error uses rose color");
}

{
  const badge = statusBadgeConfig("coming_soon", false);
  assertEq(badge.label, "Coming soon", "coming_soon label");
  assertIncludes(badge.className, "sky", "coming_soon uses sky color");
}

{
  // degraded overrides status regardless of value
  const badge = statusBadgeConfig("connected", true);
  assertEq(badge.label, "Degraded", "degraded overrides connected");
  assertIncludes(badge.className, "amber", "degraded uses amber color");

  const badge2 = statusBadgeConfig("error", true);
  assertEq(badge2.label, "Degraded", "degraded overrides error status too");
}

{
  // degraded=false should not produce "Degraded" label
  const badge = statusBadgeConfig("connected", false);
  assert(badge.label !== "Degraded", "non-degraded connected card not labeled Degraded");
}

// ─── Summary ──────────────────────────────────────────────────────────────────

console.log(
  `\n${passed + failed} assertions: ${passed} passed, ${failed} failed\n`
);
if (failed > 0) {
  process.exit(1);
}
