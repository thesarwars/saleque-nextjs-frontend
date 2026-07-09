"use client";

import React, { useEffect, useState } from "react";
import { toast } from "sonner";

import { Skeleton } from "@/components/ui/skeleton";

import { getIntegrationConfig, AppApiError } from "@/lib/integration/api";
import type { StripeConfig } from "@/lib/integration/types";

// ─── Stripe Plan Summary (read-only) ─────────────────────────────────────────

/**
 * Read-only config panel for the Stripe integration.
 *
 * Fetches plan / MRR / last invoice from GET /integrations/stripe/config
 * and renders a concise billing summary. All fields gracefully show "—"
 * or "Free plan" when null.
 */
export default function StripeConfigPanel() {
  const [loading, setLoading] = useState(true);
  const [config, setConfig] = useState<StripeConfig | null>(null);

  useEffect(() => {
    async function fetchConfig() {
      setLoading(true);
      try {
        const res = await getIntegrationConfig("stripe");
        setConfig(res.config as unknown as StripeConfig);
      } catch (err: unknown) {
        if (err instanceof AppApiError) {
          toast.error(err.message);
        } else {
          toast.error("Failed to load Stripe configuration.");
        }
      } finally {
        setLoading(false);
      }
    }
    void fetchConfig();
  }, []);

  // ── Loading ────────────────────────────────────────────────────────────────

  if (loading) {
    return (
      <div className="flex flex-col gap-2.5">
        <Skeleton className="h-4 w-28 rounded" />
        <Skeleton className="h-4 w-40 rounded" />
        <Skeleton className="h-4 w-36 rounded" />
        <Skeleton className="h-4 w-32 rounded" />
      </div>
    );
  }

  // ── Error / empty ──────────────────────────────────────────────────────────

  if (!config) {
    return (
      <p className="text-xs text-muted-foreground italic">
        Stripe configuration unavailable.
      </p>
    );
  }

  // ── Summary ────────────────────────────────────────────────────────────────

  const { plan, mrr, last_invoice, billing_portal_url } = config;

  function planLabel(p: string | null | undefined): string {
    if (!p || p === "free") return "Free plan";
    return p.charAt(0).toUpperCase() + p.slice(1) + " plan";
  }

  return (
    <div className="flex flex-col gap-3">
      <p className="text-xs font-semibold text-foreground uppercase tracking-wider">
        Billing summary
      </p>

      <div className="flex flex-col gap-1.5 rounded-lg border border-border/50 bg-background dark:bg-[#111111] px-4 py-3">
        {/* Plan */}
        <div className="flex items-center justify-between text-xs">
          <span className="text-muted-foreground">Plan</span>
          <span className="font-medium text-foreground">{planLabel(plan)}</span>
        </div>

        {/* MRR */}
        <div className="flex items-center justify-between text-xs">
          <span className="text-muted-foreground">MRR</span>
          <span className="font-medium text-foreground">
            {mrr !== null && mrr !== undefined ? `$${mrr.toFixed(2)}` : "—"}
          </span>
        </div>

        {/* Last invoice */}
        <div className="flex items-center justify-between text-xs">
          <span className="text-muted-foreground">Last invoice</span>
          <span className="font-medium text-foreground">
            {last_invoice ?? "—"}
          </span>
        </div>
      </div>

      {/* Billing portal link */}
      {billing_portal_url ? (
        <a
          href={billing_portal_url}
          target="_blank"
          rel="noopener noreferrer"
          className="text-xs text-blue-600 dark:text-blue-400 hover:underline inline-flex items-center gap-1"
        >
          Open Billing Portal
          <svg
            className="w-3 h-3"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
            aria-hidden="true"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14"
            />
          </svg>
        </a>
      ) : (
        <p className="text-xs text-muted-foreground italic">
          Billing portal is not available on the free plan. Upgrade to access
          invoices and payment settings.
        </p>
      )}
    </div>
  );
}
