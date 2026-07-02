/**
 * Unit tests for the calendar lib layer (EPIC-19 / STORY-072, T14).
 *
 * Self-contained — no external test-runner required. Run with:
 *   pnpm dlx tsx lib/calendar/__tests__/calendar.test.ts
 *
 * Coverage:
 *  - routes.ts: CALENDAR_CONNECT / CALENDAR_DISCONNECT / CALENDAR_STATUS constants
 *  - routes.ts: no /api prefix, no /internal segment, no double-slash
 *  - events.ts: parseGoogleCalendarQueryParam — connected / error / absent / unrecognized
 *  - events.ts: stripGoogleCalendarQueryParam — removes only the google param, preserves others
 *  - api.ts: AppApiError — code/status/message plumbing, instanceof Error
 */

import {
  CALENDAR_CONNECT,
  CALENDAR_DISCONNECT,
  CALENDAR_STATUS,
} from "@/lib/calendar/routes";

import {
  GOOGLE_CALENDAR_QUERY_PARAM,
  parseGoogleCalendarQueryParam,
  stripGoogleCalendarQueryParam,
} from "@/lib/calendar/events";

import { AppApiError } from "@/lib/calendar/api";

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

// ─── routes.ts ────────────────────────────────────────────────────────────────

console.log("\nroutes.ts — path constants\n");

{
  assertEq(CALENDAR_CONNECT, "/calendar/google/connect", "CALENDAR_CONNECT");
  assertEq(CALENDAR_DISCONNECT, "/calendar/google/disconnect", "CALENDAR_DISCONNECT");
  assertEq(CALENDAR_STATUS, "/calendar/status", "CALENDAR_STATUS");
}

{
  assert(!CALENDAR_CONNECT.startsWith("/api"), "CALENDAR_CONNECT does not start with /api");
  assert(!CALENDAR_DISCONNECT.includes("internal"), "CALENDAR_DISCONNECT has no /internal segment");
  assert(!CALENDAR_STATUS.includes("//"), "CALENDAR_STATUS has no double-slash");
  assert(!CALENDAR_CONNECT.includes("//"), "CALENDAR_CONNECT has no double-slash");
}

// ─── events.ts — parseGoogleCalendarQueryParam ────────────────────────────────

console.log("\nevents.ts — parseGoogleCalendarQueryParam\n");

{
  assertEq(GOOGLE_CALENDAR_QUERY_PARAM, "google", "GOOGLE_CALENDAR_QUERY_PARAM constant");
}

{
  const search = new URLSearchParams("google=connected");
  assertEq(parseGoogleCalendarQueryParam(search), "connected", "parses 'connected'");
}

{
  const search = new URLSearchParams("google=error");
  assertEq(parseGoogleCalendarQueryParam(search), "error", "parses 'error'");
}

{
  const search = new URLSearchParams("");
  assertEq(parseGoogleCalendarQueryParam(search), null, "absent param -> null");
}

{
  const search = new URLSearchParams("google=bogus");
  assertEq(parseGoogleCalendarQueryParam(search), null, "unrecognized value -> null");
}

{
  const search = new URLSearchParams("tab=account&google=connected");
  assertEq(
    parseGoogleCalendarQueryParam(search),
    "connected",
    "parses 'connected' alongside other params"
  );
}

// ─── events.ts — stripGoogleCalendarQueryParam ───────────────────────────────

console.log("\nevents.ts — stripGoogleCalendarQueryParam\n");

{
  const url = new URL("https://app.example.com/settings/profile?google=connected");
  const clean = stripGoogleCalendarQueryParam(url);
  assertEq(clean.searchParams.get("google"), null, "google param removed");
  assertEq(clean.pathname, "/settings/profile", "pathname preserved");
}

{
  const url = new URL(
    "https://app.example.com/settings/profile?tab=account&google=error"
  );
  const clean = stripGoogleCalendarQueryParam(url);
  assertEq(clean.searchParams.get("google"), null, "google param removed (mixed params)");
  assertEq(clean.searchParams.get("tab"), "account", "other params preserved");
}

{
  // Original URL object is not mutated.
  const url = new URL("https://app.example.com/settings/profile?google=connected");
  stripGoogleCalendarQueryParam(url);
  assertEq(url.searchParams.get("google"), "connected", "original URL is not mutated");
}

// ─── api.ts — AppApiError ─────────────────────────────────────────────────────

console.log("\napi.ts — AppApiError\n");

{
  const err = new AppApiError("Google Calendar sync is not configured.", "E_NOT_AVAILABLE", 422);
  assertEq(err.message, "Google Calendar sync is not configured.", "message plumbed through");
  assertEq(err.code, "E_NOT_AVAILABLE", "code plumbed through");
  assertEq(err.status, 422, "status plumbed through");
  assertEq(err.name, "AppApiError", "name is AppApiError");
  assert(err instanceof Error, "AppApiError is an instanceof Error");
  assert(err instanceof AppApiError, "instanceof AppApiError");
}

// ─── Summary ──────────────────────────────────────────────────────────────────

console.log(
  `\n${passed + failed} assertions: ${passed} passed, ${failed} failed\n`
);
if (failed > 0) {
  process.exit(1);
}
