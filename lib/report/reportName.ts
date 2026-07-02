/**
 * Auto-generated report-name builder (EPIC-21 follow-up).
 *
 * Mirrors the backend generator (`app/modules/report/naming.py`) CHARACTER-FOR-
 * CHARACTER so the live preview shown in the New Report form matches the name
 * the backend persists when the Name field is left blank.
 *
 * Format ("Human-readable"):
 *   workspace:  `{Workspace} — {Kind} ({date range})`
 *   private:    `{Workspace} — {Kind} ({date range}) · {User Name}`
 *
 * Separators: em-dash " — " (U+2014) between workspace and kind, en-dash "–"
 * (U+2013) inside date ranges, middle dot " · " (U+00B7) before the user name.
 *
 * Pure — no I/O. The single source of truth for the format is shared with the
 * backend via the spec in both files; keep them in sync.
 */

import type { ReportKind, Visibility } from "@/lib/report/types";

const KIND_LABELS: Record<ReportKind, string> = {
  deal: "Deal",
  lead: "Lead",
  task: "Task",
  activity: "Activity",
};

const MONTHS = [
  "Jan", "Feb", "Mar", "Apr", "May", "Jun",
  "Jul", "Aug", "Sep", "Oct", "Nov", "Dec",
];

const MAX_LEN = 256;

interface YMD {
  y: number;
  m: number; // 1-12
  d: number; // 1-31
}

/** Parse an ISO "YYYY-MM-DD" date string (as emitted by the date inputs). */
function parseYMD(value?: string | null): YMD | null {
  if (!value) return null;
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value.trim());
  if (!match) return null;
  const y = Number(match[1]);
  const m = Number(match[2]);
  const d = Number(match[3]);
  if (m < 1 || m > 12 || d < 1 || d > 31) return null;
  return { y, m, d };
}

/** "Jun 1, 2026" — abbreviated month, no leading zero on the day. */
function formatFull(p: YMD): string {
  return `${MONTHS[p.m - 1]} ${p.d}, ${p.y}`;
}

/**
 * Human date-range string. Mirrors the backend cases exactly:
 *   none            -> "All time"
 *   from only       -> "From Jun 1, 2026"
 *   to only         -> "Through Jun 30, 2026"
 *   same y & month  -> "Jun 1–30, 2026"
 *   same y, diff m   -> "Jun 1 – Jul 15, 2026"
 *   diff year       -> "Dec 1, 2025 – Jan 15, 2026"
 */
export function formatDateRange(from?: string | null, to?: string | null): string {
  const f = parseYMD(from);
  const t = parseYMD(to);

  if (!f && !t) return "All time";
  if (f && !t) return `From ${formatFull(f)}`;
  if (!f && t) return `Through ${formatFull(t)}`;

  // both present
  const a = f as YMD;
  const b = t as YMD;
  if (a.y === b.y && a.m === b.m) {
    return `${MONTHS[a.m - 1]} ${a.d}–${b.d}, ${a.y}`;
  }
  if (a.y === b.y) {
    return `${MONTHS[a.m - 1]} ${a.d} – ${MONTHS[b.m - 1]} ${b.d}, ${a.y}`;
  }
  return `${formatFull(a)} – ${formatFull(b)}`;
}

export interface ReportNameParts {
  workspaceName: string;
  kind: ReportKind;
  dateFrom?: string | null;
  dateTo?: string | null;
  visibility: Visibility;
  /** Owner's display name — only appended for private reports. */
  userName?: string | null;
}

/**
 * Build the auto-generated report name. Returns "" only if there is truly
 * nothing to render (never expected — workspaceName falls back to "Workspace").
 */
export function buildReportName(parts: ReportNameParts): string {
  const kindLabel = KIND_LABELS[parts.kind] ?? String(parts.kind);
  const workspace = (parts.workspaceName ?? "").trim() || "Workspace";
  const range = formatDateRange(parts.dateFrom, parts.dateTo);

  let name = `${workspace} — ${kindLabel} (${range})`;

  if (parts.visibility === "private") {
    const user = (parts.userName ?? "").trim();
    if (user) name += ` · ${user}`;
  }

  return name.length > MAX_LEN ? name.slice(0, MAX_LEN) : name;
}
