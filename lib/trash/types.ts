// ---- Backend (API) types — snake_case ----

export type TrashKind = "lead" | "account" | "deal" | "task" | "activity";

/** Shape returned by GET /trash */
export interface TrashItemApiResponse {
  kind: TrashKind;
  id: string;
  label: string;
  deleted_at: string; // ISO 8601
  workspace_id: string;
}

export interface TrashListApiResponse {
  items: TrashItemApiResponse[];
  total: number;
  limit: number;
  offset: number;
}

export interface TrashRestoreApiResponse {
  restored: boolean;
}

export interface TrashDeleteApiResponse {
  deleted: boolean;
}

// ---- UI types — camelCase ----

export type BadgeVariant = "green" | "blue" | "amber" | "red" | "violet" | "gray";

export type TrashItemType = "lead" | "deal" | "task" | "account" | "activity";

export interface TrashedItem {
  id: string;
  type: TrashItemType;
  name: string;
  subtitle: string;
  badge: string;
  badgeVariant: BadgeVariant;
  value?: string;
  image?: string;
  deletedAt: string;
  deletedBy: string;
  expiresAt: string;
}

// ---- Mapping helpers ----

/** Returns a capitalized kind label and a sensible badge variant per kind. */
export function kindBadgeVariant(kind: TrashKind): BadgeVariant {
  const map: Record<TrashKind, BadgeVariant> = {
    lead: "violet",
    deal: "blue",
    task: "amber",
    account: "green",
    activity: "gray",
  };
  return map[kind];
}

function capitalize(s: string): string {
  return s.charAt(0).toUpperCase() + s.slice(1);
}

/** Compute expiresAt as deleted_at + 30 days */
function addDays(iso: string, days: number): string {
  const d = new Date(iso);
  d.setDate(d.getDate() + days);
  return d.toISOString();
}

export function toTrashedItemUI(r: TrashItemApiResponse): TrashedItem {
  return {
    id: r.id,
    type: r.kind as TrashItemType,
    name: r.label,
    subtitle: capitalize(r.kind),
    badge: capitalize(r.kind),
    badgeVariant: kindBadgeVariant(r.kind),
    deletedAt: r.deleted_at,
    deletedBy: "—",
    expiresAt: addDays(r.deleted_at, 30),
  };
}
