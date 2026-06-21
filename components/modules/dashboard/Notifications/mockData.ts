/**
 * Mock notification data for the /notifications full-page view (STORY-046).
 * Uses the real Notification type from lib/notification/types so that
 * NotificationList / NotificationItem can be shared without type gymnastics.
 *
 * NOTE: Do NOT use this in the dropdown — the dropdown is wired to the live API
 * via useNotificationPolling (STORY-044).
 */
import type { Notification } from "@/lib/notification/types";

export type { Notification };

export const mockNotifications: Notification[] = [
  {
    id: "1",
    eventKind: "task.assigned",
    payload: { actor_name: "eleantitlts", title: "Task name" },
    channels: ["in_app"],
    deepLink: null,
    readAt: null,
    createdAt: new Date(Date.now() - 60000).toISOString(),
    isUnread: true,
  },
  {
    id: "2",
    eventKind: "lead.assigned",
    payload: { actor_name: "John Doe", name: "Acme Corp" },
    channels: ["in_app"],
    deepLink: null,
    readAt: null,
    createdAt: new Date(Date.now() - 300000).toISOString(),
    isUnread: true,
  },
  {
    id: "3",
    eventKind: "deal.won",
    payload: { actor_name: "Sarah Connor", name: "Enterprise Upgrade" },
    channels: ["in_app"],
    deepLink: null,
    readAt: new Date(Date.now() - 3600000).toISOString(),
    createdAt: new Date(Date.now() - 3600000).toISOString(),
    isUnread: false,
  },
  {
    id: "4",
    eventKind: "task.comment",
    payload: {
      actor_name: "eleantitlts",
      title: "Task name",
    },
    channels: ["in_app"],
    deepLink: null,
    readAt: new Date(Date.now() - 7200000).toISOString(),
    createdAt: new Date(Date.now() - 7200000).toISOString(),
    isUnread: false,
  },
  {
    id: "5",
    eventKind: "activity.reminder",
    payload: { actor_name: "Alex Mercer", title: "Call scheduled for tomorrow at 10:00 AM" },
    channels: ["in_app"],
    deepLink: null,
    readAt: null,
    createdAt: new Date(Date.now() - 14400000).toISOString(),
    isUnread: true,
  },
  {
    id: "6",
    eventKind: "workspace.updated",
    payload: { actor_name: "Emma Watson", name: "Sales HQ" },
    channels: ["in_app"],
    deepLink: null,
    readAt: new Date(Date.now() - 86400000).toISOString(),
    createdAt: new Date(Date.now() - 86400000).toISOString(),
    isUnread: false,
  },
  {
    id: "7",
    eventKind: "security.alert",
    payload: { actor_name: "System", title: "New login from Chrome on Windows" },
    channels: ["in_app"],
    deepLink: null,
    readAt: new Date(Date.now() - 172800000).toISOString(),
    createdAt: new Date(Date.now() - 172800000).toISOString(),
    isUnread: false,
  },
  {
    id: "8",
    eventKind: "task.completed",
    payload: { actor_name: "Peter Parker", title: "Prepare API Integration Schema" },
    channels: ["in_app"],
    deepLink: null,
    readAt: new Date(Date.now() - 259200000).toISOString(),
    createdAt: new Date(Date.now() - 259200000).toISOString(),
    isUnread: false,
  },
  {
    id: "9",
    eventKind: "invoice.generated",
    payload: { actor_name: "System", title: "Invoice #INV-2026-004" },
    channels: ["in_app"],
    deepLink: null,
    readAt: new Date(Date.now() - 604800000).toISOString(),
    createdAt: new Date(Date.now() - 604800000).toISOString(),
    isUnread: false,
  },
  {
    id: "10",
    eventKind: "lead.assigned",
    payload: { actor_name: "Clark Kent", name: "Daily Planet" },
    channels: ["in_app"],
    deepLink: null,
    readAt: new Date(Date.now() - 1209600000).toISOString(),
    createdAt: new Date(Date.now() - 1209600000).toISOString(),
    isUnread: false,
  },
];
