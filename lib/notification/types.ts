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
