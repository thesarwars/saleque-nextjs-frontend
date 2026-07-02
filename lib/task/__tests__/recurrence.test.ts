/**
 * Unit tests for the task recurrence lib layer (EPIC-19 / STORY-073, T13).
 *
 * Self-contained — no external test-runner required. Run with:
 *   pnpm dlx tsx lib/task/__tests__/recurrence.test.ts
 *
 * Coverage:
 *  - buildRrule: none / daily / weekdays / weekly / monthly presets
 *  - buildRrule: custom passthrough (trimmed verbatim)
 *  - buildRrule: custom throws RecurrenceInputError when empty/invalid
 *  - parseRrule: round-trips every canonical preset string back to its preset
 *  - parseRrule: case-insensitive matching
 *  - parseRrule: unrecognized/valid RRULE round-trips to "custom" with text preserved
 *  - parseRrule: null/empty -> "none"
 *  - validateCustomRrule: missing FREQ, unsupported FREQ, embedded DTSTART, valid rule
 *  - recurrencePresetLabel / RECURRENCE_PRESET_LABELS / RECURRENCE_PRESET_ORDER
 *  - RECURRENCE_SPAWN_ON_LABELS / DEFAULT_RECURRENCE_SPAWN_ON
 */

import {
  buildRrule,
  parseRrule,
  validateCustomRrule,
  recurrencePresetLabel,
  RECURRENCE_PRESET_LABELS,
  RECURRENCE_PRESET_ORDER,
  RECURRENCE_SPAWN_ON_LABELS,
  DEFAULT_RECURRENCE_SPAWN_ON,
  RecurrenceInputError,
  type RecurrencePreset,
} from "@/lib/task/recurrence";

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

function assertThrows(fn: () => void, label: string): void {
  try {
    fn();
    assert(false, `${label} (expected to throw, did not)`);
  } catch {
    assert(true, label);
  }
}

// ─── buildRrule — canonical presets ───────────────────────────────────────────

console.log("\nbuildRrule — canonical presets\n");

{
  assertEq(buildRrule("none"), null, 'buildRrule("none") -> null');
  assertEq(buildRrule("daily"), "FREQ=DAILY", 'buildRrule("daily")');
  assertEq(
    buildRrule("weekdays"),
    "FREQ=WEEKLY;BYDAY=MO,TU,WE,TH,FR",
    'buildRrule("weekdays") -> BYDAY=MO,TU,WE,TH,FR'
  );
  assertEq(buildRrule("weekly"), "FREQ=WEEKLY", 'buildRrule("weekly")');
  assertEq(buildRrule("monthly"), "FREQ=MONTHLY", 'buildRrule("monthly")');
}

// ─── buildRrule — custom passthrough ──────────────────────────────────────────

console.log("\nbuildRrule — custom passthrough\n");

{
  assertEq(
    buildRrule("custom", "FREQ=WEEKLY;BYDAY=MO,WE,FR;COUNT=5"),
    "FREQ=WEEKLY;BYDAY=MO,WE,FR;COUNT=5",
    "custom rule passed through verbatim"
  );
  assertEq(
    buildRrule("custom", "  FREQ=YEARLY;BYMONTH=1;BYMONTHDAY=1  "),
    "FREQ=YEARLY;BYMONTH=1;BYMONTHDAY=1",
    "custom rule is trimmed"
  );
}

{
  assertThrows(
    () => buildRrule("custom", ""),
    "custom with empty string throws RecurrenceInputError"
  );
  assertThrows(
    () => buildRrule("custom", "   "),
    "custom with whitespace-only string throws"
  );
  assertThrows(
    () => buildRrule("custom", undefined),
    "custom with undefined throws"
  );
  assertThrows(
    () => buildRrule("custom", "COUNT=5"),
    "custom missing FREQ throws"
  );
  assertThrows(
    () => buildRrule("custom", "FREQ=HOURLY"),
    "custom with unsupported FREQ=HOURLY throws"
  );

  try {
    buildRrule("custom", "");
  } catch (err) {
    assert(
      err instanceof RecurrenceInputError,
      "buildRrule custom throws a RecurrenceInputError instance"
    );
  }
}

// ─── parseRrule — round-trip every canonical preset ───────────────────────────

console.log("\nparseRrule — round-trip canonical presets\n");

{
  const presetsToRoundTrip: Exclude<RecurrencePreset, "none" | "custom">[] = [
    "daily",
    "weekdays",
    "weekly",
    "monthly",
  ];
  for (const preset of presetsToRoundTrip) {
    const rule = buildRrule(preset);
    const parsed = parseRrule(rule);
    assertEq(parsed.preset, preset, `parseRrule(buildRrule("${preset}")) -> preset "${preset}"`);
    assertEq(parsed.customRule, "", `parseRrule(buildRrule("${preset}")).customRule is empty`);
  }
}

{
  // Case-insensitive matching
  const parsed = parseRrule("freq=weekly;byday=mo,tu,we,th,fr");
  assertEq(parsed.preset, "weekdays", "parseRrule is case-insensitive (lowercase weekdays)");
}

{
  const parsed = parseRrule("Freq=Daily");
  assertEq(parsed.preset, "daily", "parseRrule is case-insensitive (mixed-case daily)");
}

// ─── parseRrule — none / custom fallback ──────────────────────────────────────

console.log("\nparseRrule — none / custom fallback\n");

{
  assertEq(parseRrule(null).preset, "none", "parseRrule(null) -> none");
  assertEq(parseRrule(undefined).preset, "none", "parseRrule(undefined) -> none");
  assertEq(parseRrule("").preset, "none", 'parseRrule("") -> none');
  assertEq(parseRrule("   ").preset, "none", "parseRrule(whitespace) -> none");
}

{
  // A valid but non-canonical RRULE round-trips to "custom" with the
  // original text preserved verbatim.
  const raw = "FREQ=WEEKLY;BYDAY=MO,WE,FR;COUNT=5";
  const parsed = parseRrule(raw);
  assertEq(parsed.preset, "custom", "non-canonical valid RRULE -> custom");
  assertEq(parsed.customRule, raw, "custom text preserved verbatim");
}

{
  const raw = "FREQ=YEARLY;BYMONTH=6;BYMONTHDAY=15";
  const parsed = parseRrule(raw);
  assertEq(parsed.preset, "custom", "FREQ=YEARLY -> custom (not a preset)");
  assertEq(parsed.customRule, raw, "YEARLY custom text preserved");
}

{
  // Round-trip through buildRrule -> parseRrule -> buildRrule for a custom rule.
  const raw = "FREQ=MONTHLY;BYMONTHDAY=1,15;COUNT=12";
  const built = buildRrule("custom", raw);
  const parsed = parseRrule(built);
  assertEq(parsed.preset, "custom", "custom round-trip preset");
  const rebuilt = buildRrule(parsed.preset, parsed.customRule);
  assertEq(rebuilt, raw, "custom round-trip rebuilds identical RRULE");
}

// ─── validateCustomRrule ──────────────────────────────────────────────────────

console.log("\nvalidateCustomRrule\n");

{
  assertEq(validateCustomRrule(""), "Custom repeat rule is required.", "empty string error");
  assert(
    validateCustomRrule("COUNT=5") !== null,
    "missing FREQ produces an error"
  );
  assert(
    validateCustomRrule("FREQ=SECONDLY") !== null,
    "unsupported FREQ=SECONDLY produces an error"
  );
  assert(
    validateCustomRrule("FREQ=MINUTELY") !== null,
    "unsupported FREQ=MINUTELY produces an error"
  );
  assert(
    validateCustomRrule("DTSTART:20260101T090000Z\nFREQ=DAILY") !== null,
    "embedded DTSTART line produces an error"
  );
  assertEq(
    validateCustomRrule("FREQ=WEEKLY;BYDAY=MO,WE,FR;COUNT=5"),
    null,
    "a valid RRULE returns null (no error)"
  );
  assertEq(validateCustomRrule("FREQ=YEARLY"), null, "FREQ=YEARLY is valid");
}

{
  // Malformed BYDAY tokens (anything outside MO,TU,WE,TH,FR,SA,SU)
  assert(
    validateCustomRrule("FREQ=WEEKLY;BYDAY=XX") !== null,
    "invalid BYDAY token 'XX' produces an error"
  );
  assert(
    validateCustomRrule("FREQ=WEEKLY;BYDAY=MONDAY") !== null,
    "full weekday name 'MONDAY' produces an error"
  );
  assert(
    validateCustomRrule("FREQ=WEEKLY;BYDAY=MO,ZZ,FR") !== null,
    "one bad token among otherwise-valid tokens still produces an error"
  );
  // Ordinal-prefixed BYDAY tokens (RFC 5545) remain valid — lax otherwise.
  assertEq(
    validateCustomRrule("FREQ=MONTHLY;BYDAY=2FR"),
    null,
    "ordinal BYDAY token '2FR' is valid"
  );
  assertEq(
    validateCustomRrule("FREQ=MONTHLY;BYDAY=-1MO"),
    null,
    "negative ordinal BYDAY token '-1MO' is valid"
  );
}

{
  // Multi-line / multi-clause input is rejected — only a single RRULE
  // clause is supported (mirrors the backend's rrulestr-based rejection of
  // RDATE/EXRULE/multi-rule sets).
  assert(
    validateCustomRrule("FREQ=DAILY\nFREQ=WEEKLY") !== null,
    "multi-line input (two lines) produces an error"
  );
  assert(
    validateCustomRrule("FREQ=DAILY\r\nCOUNT=5") !== null,
    "multi-line input with CRLF produces an error"
  );
  assert(
    validateCustomRrule("FREQ=DAILY;FREQ=WEEKLY") !== null,
    "a second FREQ= on one line produces an error"
  );
}

// ─── Labels ───────────────────────────────────────────────────────────────────

console.log("\nlabels\n");

{
  assertEq(recurrencePresetLabel("none"), "Does not repeat", "none label");
  assertEq(recurrencePresetLabel("daily"), "Daily", "daily label");
  assertEq(recurrencePresetLabel("weekdays"), "Every weekday (Mon–Fri)", "weekdays label");
  assertEq(recurrencePresetLabel("weekly"), "Weekly", "weekly label");
  assertEq(recurrencePresetLabel("monthly"), "Monthly", "monthly label");
  assertEq(recurrencePresetLabel("custom"), "Custom", "custom label");

  assert(
    recurrencePresetLabel("weekly") === RECURRENCE_PRESET_LABELS["weekly"],
    "recurrencePresetLabel returns same value as RECURRENCE_PRESET_LABELS lookup"
  );
}

{
  assertEq(RECURRENCE_PRESET_ORDER.length, 6, "RECURRENCE_PRESET_ORDER has 6 entries");
  assertEq(RECURRENCE_PRESET_ORDER[0], "none", "first preset is none");
  assertEq(
    RECURRENCE_PRESET_ORDER[RECURRENCE_PRESET_ORDER.length - 1],
    "custom",
    "last preset is custom"
  );
}

{
  assertEq(DEFAULT_RECURRENCE_SPAWN_ON, "completed_at", "default spawn-on is completed_at");
  assertEq(
    RECURRENCE_SPAWN_ON_LABELS["completed_at"],
    "After the task is completed",
    "completed_at label"
  );
  assertEq(RECURRENCE_SPAWN_ON_LABELS["due_at"], "On the due date", "due_at label");
}

// ─── Summary ──────────────────────────────────────────────────────────────────

console.log(
  `\n${passed + failed} assertions: ${passed} passed, ${failed} failed\n`
);
if (failed > 0) {
  process.exit(1);
}
