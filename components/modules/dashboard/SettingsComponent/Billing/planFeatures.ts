/**
 * Marketing copy for the plan-select (Upgrade) dialog — STORY-058.
 *
 * DRAFT content: the Stripe catalog (`GET /billing/plans`) supplies prices,
 * but plan *features* are not modelled anywhere yet (EPIC-15 calls them
 * "config-driven features" without enumerating them). This is presentational
 * copy only — edit freely. Bullets are grounded in the product's real
 * capability areas (pipelines, calendar sync, analytics/reports, AI Hub,
 * audit log, storage quota) so they map to features that actually exist.
 */

import type { PlanId } from "@/lib/billing/types";

export interface PlanCopy {
  tagline: string;
  features: string[];
  /** Optional highlight ribbon, e.g. "Recommended" / "Best Selling". */
  badge?: string;
}

export const PLAN_FEATURES: Record<PlanId, PlanCopy> = {
  silver: {
    tagline: "For growing teams getting organized.",
    features: [
      "Unlimited leads, deals & contacts",
      "Custom pipelines, fields & tags",
      "Tasks, reminders & Google Calendar sync",
      "Email templates & scheduling",
      "CSV import / export",
      "Standard email support",
    ],
  },
  gold: {
    tagline: "For teams that want automation & insight.",
    badge: "Recommended",
    features: [
      "Everything in Silver",
      "Advanced analytics & custom reports",
      "AI Hub — assistant & enrichment credits",
      "Audit log & advanced security",
      "Higher attachment storage quota",
      "Priority support",
    ],
  },
};
