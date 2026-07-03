// ─── Feed filter (STORY-046) ─────────────────────────────────────────────────

export type NotificationFilter = "all" | "assignments" | "mentions" | "system";

// ─── Paginated feed API response (snake_case — wire) ─────────────────────────

export interface NotificationPageApiResponse {
  items: NotificationApiResponse[];
  next_cursor: string | null;
}

// ─── Paginated feed UI type (camelCase) ──────────────────────────────────────

export interface NotificationPage {
  items: Notification[];
  nextCursor: string | null;
}

// ─── Notification Preference types (STORY-045 / T9) ─────────────────────────

/** Raw API shape (snake_case) — mirrors PreferenceOut from backend. */
export interface PreferenceApiResponse {
  event_kind: string;
  label: string;
  in_app: boolean;
  email: boolean;
  sms: boolean;
  push: boolean;
  quiet_hours_start: string | null;
  quiet_hours_end: string | null;
  timezone: string;
  produces_notifications: boolean;
  push_available: boolean;
}

export interface PreferenceMatrixApiResponse {
  items: PreferenceApiResponse[];
  sms_opt_in: boolean;
}

/** UI type (camelCase). */
export interface NotificationPreference {
  eventKind: string;
  label: string;
  inApp: boolean;
  email: boolean;
  sms: boolean;
  push: boolean;
  quietHoursStart: string | null;
  quietHoursEnd: string | null;
  timezone: string;
  producesNotifications: boolean;
  pushAvailable: boolean;
}

export interface PreferenceMatrix {
  items: NotificationPreference[];
  smsOptIn: boolean;
}

/** Partial update payload (camelCase) — serialised to snake_case before sending. */
export type PreferenceUpdate = Partial<{
  inApp: boolean;
  email: boolean;
  sms: boolean;
  push: boolean;
  quietHoursStart: string | null;
  quietHoursEnd: string | null;
  timezone: string;
}>;

export function toPreferenceUI(r: PreferenceApiResponse): NotificationPreference {
  return {
    eventKind: r.event_kind,
    label: r.label,
    inApp: r.in_app,
    email: r.email,
    sms: r.sms,
    push: r.push,
    quietHoursStart: r.quiet_hours_start,
    quietHoursEnd: r.quiet_hours_end,
    timezone: r.timezone,
    producesNotifications: r.produces_notifications,
    pushAvailable: r.push_available,
  };
}

// ─── API response (snake_case — mirrors NotificationOut from backend schemas.py) ─

export interface NotificationApiResponse {
  id: string;
  event_kind: string;
  payload: Record<string, unknown>;
  channels: string[];
  deep_link: string | null;
  read_at: string | null;
  created_at: string;
}

export interface NotificationFeedApiResponse {
  items: NotificationApiResponse[];
}

export interface UnreadCountApiResponse {
  count: number;
}

// ─── UI type (camelCase) ──────────────────────────────────────────────────────

export interface Notification {
  id: string;
  eventKind: string;
  payload: Record<string, unknown>;
  channels: string[];
  deepLink: string | null;
  readAt: string | null;
  createdAt: string;
  /** Whether this notification has not been read yet */
  isUnread: boolean;
}

export type UnreadCount = number;

// ─── Mapper ──────────────────────────────────────────────────────────────────

export function toNotificationUI(r: NotificationApiResponse): Notification {
  return {
    id: r.id,
    eventKind: r.event_kind,
    payload: r.payload,
    channels: r.channels,
    deepLink: r.deep_link,
    readAt: r.read_at,
    createdAt: r.created_at,
    isUnread: r.read_at === null,
  };
}

// ─── Event-kind → human label ─────────────────────────────────────────────────
// Keep additions consistent: "<subject> <verb> [object]".

export function notificationLabel(n: Notification): { title: string; preview: string } {
  const p = n.payload;
  const actorName = typeof p.actor_name === "string" ? p.actor_name : "";
  const title = typeof p.title === "string" ? p.title : "";
  const name = typeof p.name === "string" ? p.name : "";

  switch (n.eventKind) {
    case "task.assigned":
      return {
        title: "Task assigned to you",
        preview: title ? `"${title}" was assigned to you${actorName ? ` by ${actorName}` : ""}` : "A task was assigned to you.",
      };
    case "task.completed":
      return {
        title: "Task completed",
        preview: title ? `"${title}" has been completed${actorName ? ` by ${actorName}` : ""}.` : "A task was completed.",
      };
    case "task.comment":
      return {
        title: "New comment on task",
        preview: title ? `${actorName || "Someone"} commented on "${title}".` : "A new comment was added.",
      };
    case "deal.won":
      return {
        title: "Deal won",
        preview: name ? `Deal "${name}" was marked as Won.` : "A deal was marked Won.",
      };
    case "deal.lost":
      return {
        title: "Deal lost",
        preview: name ? `Deal "${name}" was marked as Lost.` : "A deal was marked Lost.",
      };
    case "deal.assigned":
      return {
        title: "Deal assigned to you",
        preview: name ? `"${name}" was assigned to you${actorName ? ` by ${actorName}` : ""}.` : "A deal was assigned to you.",
      };
    case "lead.assigned":
      return {
        title: "Lead assigned to you",
        preview: name ? `Lead "${name}" was assigned to you${actorName ? ` by ${actorName}` : ""}.` : "A lead was assigned to you.",
      };
    case "activity.reminder":
      return {
        title: "Activity reminder",
        preview: title ? `Reminder: "${title}"` : "You have an upcoming activity.",
      };
    case "csv.import_completed": {
      const parts: string[] = [];
      if (typeof p.created === "number" && p.created) parts.push(`${p.created.toLocaleString()} created`);
      if (typeof p.updated === "number" && p.updated) parts.push(`${p.updated.toLocaleString()} updated`);
      if (typeof p.skipped === "number" && p.skipped) parts.push(`${p.skipped.toLocaleString()} skipped`);
      if (typeof p.error === "number" && p.error) parts.push(`${p.error.toLocaleString()} errors`);
      const fileName = typeof p.name === "string" && p.name ? `"${p.name}"` : "Your import";
      return {
        title: "Import completed",
        preview: `${fileName} finished${parts.length ? ` — ${parts.join(", ")}` : ""}.`,
      };
    }
    case "csv.import_failed": {
      const kind = typeof p.record_type === "string" ? p.record_type : "record";
      return {
        title: "Import failed",
        preview: `Your ${kind} import could not be completed${typeof p.reason === "string" && p.reason ? `: ${p.reason}` : "."}`,
      };
    }
    default: {
      // Fallback: convert snake_case event kind to sentence
      const readable = n.eventKind.replace(/[._]/g, " ");
      return {
        title: readable.charAt(0).toUpperCase() + readable.slice(1),
        preview: actorName ? `${actorName} triggered this notification.` : "You have a new notification.",
      };
    }
  }
}
