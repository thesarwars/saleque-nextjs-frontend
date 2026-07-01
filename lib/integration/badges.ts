import type { IntegrationStatus } from "@/lib/integration/types";

// ─── Status badge configuration ───────────────────────────────────────────────

/**
 * Visual configuration for an integration status badge.
 *
 * `label`     – human-readable badge text.
 * `className` – Tailwind class string for the badge pill.
 */
export interface BadgeConfig {
  label: string;
  className: string;
}

/**
 * Return the visual badge configuration for an integration card.
 *
 * `degraded` overrides `status`: a connected integration that is degraded
 * (e.g. Slack bot token revoked after connecting) surfaces an amber badge
 * regardless of the status field.
 *
 * @param status   - IntegrationStatus from the API.
 * @param degraded - Whether the integration is currently degraded.
 */
export function statusBadgeConfig(
  status: IntegrationStatus,
  degraded: boolean
): BadgeConfig {
  if (degraded) {
    return {
      label: "Degraded",
      className:
        "bg-amber-100 text-amber-700 dark:bg-amber-900/40 dark:text-amber-300",
    };
  }
  switch (status) {
    case "connected":
      return {
        label: "Connected",
        className:
          "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-300",
      };
    case "disconnected":
      return {
        label: "Disconnected",
        className:
          "bg-muted/60 text-muted-foreground",
      };
    case "error":
      return {
        label: "Error",
        className:
          "bg-rose-100 text-rose-700 dark:bg-rose-900/40 dark:text-rose-300",
      };
    case "coming_soon":
      return {
        label: "Coming soon",
        className:
          "bg-sky-100 text-sky-700 dark:bg-sky-900/40 dark:text-sky-300",
      };
  }
}
