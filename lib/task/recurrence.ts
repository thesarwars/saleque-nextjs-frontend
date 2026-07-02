/**
 * Pure RRULE (RFC 5545) preset <-> string builder/parser for the recurring
 * task "Repeat" picker (EPIC-19 / STORY-073).
 *
 * Pure functions only — no DB access, no I/O, no React. Mirrors the
 * supported-FREQ contract of the backend recurrence engine
 * (`app/modules/task/recurrence.py::validate_rrule`) so a rule built here
 * never gets rejected with a 422:
 *   - Supported FREQ: DAILY, WEEKLY, MONTHLY, YEARLY.
 *   - A single RRULE clause only (no RDATE/EXRULE/multi-rule sets, no
 *     embedded DTSTART line — `tasks.recurring_rule` stores the RRULE
 *     clause only).
 *
 * `tasks.recurrence_spawn_on` (`"completed_at" | "due_at"`) is a sibling
 * field, not part of the RRULE string itself — see `RecurrenceSpawnOn`.
 */

// ─── Recurrence presets ───────────────────────────────────────────────────────

/**
 * The common repeat patterns exposed by the "Repeat" picker, per
 * STORY-073's acceptance criteria ("daily / weekdays / weekly / monthly /
 * custom RRULE"). `"none"` represents "does not repeat" (no
 * `recurring_rule` at all) and is not itself a valid RRULE.
 */
export type RecurrencePreset =
  | "none"
  | "daily"
  | "weekdays"
  | "weekly"
  | "monthly"
  | "custom";

/** Ordered list of presets, in the order they should appear in the picker. */
export const RECURRENCE_PRESET_ORDER: RecurrencePreset[] = [
  "none",
  "daily",
  "weekdays",
  "weekly",
  "monthly",
  "custom",
];

/** Human-readable label for each preset. */
export const RECURRENCE_PRESET_LABELS: Record<RecurrencePreset, string> = {
  none: "Does not repeat",
  daily: "Daily",
  weekdays: "Every weekday (Mon–Fri)",
  weekly: "Weekly",
  monthly: "Monthly",
  custom: "Custom",
};

/** Returns the human-readable label for a given preset. */
export function recurrencePresetLabel(preset: RecurrencePreset): string {
  return RECURRENCE_PRESET_LABELS[preset];
}

// ─── Spawn-on (mirrors backend RecurrenceSpawnOn Literal) ────────────────────

/**
 * `tasks.recurrence_spawn_on` — mirrors the backend Literal exactly
 * (`app/modules/task/schemas.py::RecurrenceSpawnOn`) and the DB CHECK
 * constraint `ck_tasks_recurrence_spawn_on`.
 */
export type RecurrenceSpawnOn = "completed_at" | "due_at";

export const RECURRENCE_SPAWN_ON_LABELS: Record<RecurrenceSpawnOn, string> = {
  completed_at: "After the task is completed",
  due_at: "On the due date",
};

export const DEFAULT_RECURRENCE_SPAWN_ON: RecurrenceSpawnOn = "completed_at";

// ─── Canonical RRULE strings for each non-custom preset ──────────────────────

const PRESET_RULES: Record<Exclude<RecurrencePreset, "none" | "custom">, string> = {
  daily: "FREQ=DAILY",
  weekdays: "FREQ=WEEKLY;BYDAY=MO,TU,WE,TH,FR",
  weekly: "FREQ=WEEKLY",
  monthly: "FREQ=MONTHLY",
};

// ─── FREQ support (mirrors backend `_SUPPORTED_FREQ`) ────────────────────────

const SUPPORTED_FREQ = new Set(["DAILY", "WEEKLY", "MONTHLY", "YEARLY"]);
const FREQ_RE = /FREQ=([A-Za-z]+)/;

/** Thrown by `buildRrule` when a custom RRULE is missing or invalid. */
export class RecurrenceInputError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "RecurrenceInputError";
  }
}

/**
 * Validate a raw RRULE string against the same shape rules the backend
 * enforces (empty check, `FREQ=` presence, supported `FREQ` value).
 *
 * Returns a human-readable error message, or `null` when valid. This is a
 * best-effort client-side pre-check (a full RFC 5545 parse is left to the
 * backend's `python-dateutil`-based `validate_rrule`) — it exists purely to
 * give the user inline feedback before submit, not as the source of truth.
 */
export function validateCustomRrule(rule: string): string | null {
  const trimmed = rule.trim();
  if (!trimmed) return "Custom repeat rule is required.";
  if (/^DTSTART/im.test(trimmed)) {
    return "Do not include DTSTART — only the RRULE clause is stored.";
  }
  const match = FREQ_RE.exec(trimmed.toUpperCase());
  if (!match) return "RRULE must include a FREQ component (e.g. FREQ=WEEKLY).";
  const freq = match[1];
  if (!SUPPORTED_FREQ.has(freq)) {
    return `Unsupported FREQ=${freq}; supported: DAILY, WEEKLY, MONTHLY, YEARLY.`;
  }
  return null;
}

/**
 * Build the RRULE string for a given preset.
 *
 * - `"none"` -> `null` (no recurrence).
 * - `"daily" | "weekdays" | "weekly" | "monthly"` -> the canonical RRULE for
 *   that preset (ignores `customRule`).
 * - `"custom"` -> `customRule`, trimmed and passed through verbatim (raw
 *   RRULE passthrough), after validation.
 *
 * @throws {RecurrenceInputError} when `preset === "custom"` and
 *   `customRule` is empty or fails `validateCustomRrule`.
 */
export function buildRrule(
  preset: RecurrencePreset,
  customRule?: string | null
): string | null {
  if (preset === "none") return null;
  if (preset === "custom") {
    const trimmed = (customRule ?? "").trim();
    const error = validateCustomRrule(trimmed);
    if (error) throw new RecurrenceInputError(error);
    return trimmed;
  }
  return PRESET_RULES[preset];
}

// ─── Parsing (round-trip: recurring_rule -> preset selection) ────────────────

export interface ParsedRecurrence {
  preset: RecurrencePreset;
  /** Raw RRULE text — populated only when `preset === "custom"`. */
  customRule: string;
}

/**
 * Parse a stored `recurring_rule` back into a preset selection.
 *
 * Recognizes the exact canonical strings produced by `buildRrule` for the
 * non-custom presets (case-insensitive); anything else — including a valid
 * RRULE that just isn't one of the canonical forms — round-trips to
 * `"custom"` with the original text preserved verbatim in `customRule`, per
 * STORY-073 ("re-selects the matching preset (or shows custom)").
 */
export function parseRrule(rule: string | null | undefined): ParsedRecurrence {
  if (!rule || !rule.trim()) return { preset: "none", customRule: "" };
  const trimmed = rule.trim();
  const upper = trimmed.toUpperCase();

  for (const preset of Object.keys(PRESET_RULES) as (keyof typeof PRESET_RULES)[]) {
    if (upper === PRESET_RULES[preset]) {
      return { preset, customRule: "" };
    }
  }

  return { preset: "custom", customRule: trimmed };
}
