"use client";

import React, { useCallback, useEffect, useState } from "react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";

import { listIntegrations, AppApiError } from "@/lib/integration/api";
import type { IntegrationCard } from "@/lib/integration/types";

import IntegrationCardView from "./IntegrationCardView";

// ─── Loading skeleton grid ────────────────────────────────────────────────────

function GridSkeleton() {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
      {[1, 2, 3].map((i) => (
        <Skeleton key={i} className="h-52 rounded-xl" />
      ))}
    </div>
  );
}

// ─── Empty state ──────────────────────────────────────────────────────────────

function EmptyState() {
  return (
    <div className="flex flex-col items-center justify-center py-16 gap-3 text-center">
      <div className="p-3 bg-muted/40 rounded-full">
        <svg
          className="w-8 h-8 text-muted-foreground"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
          aria-hidden="true"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={1.5}
            d="M13 10V3L4 14h7v7l9-11h-7z"
          />
        </svg>
      </div>
      <div>
        <p className="text-sm font-medium text-foreground">
          No integrations available
        </p>
        <p className="text-xs text-muted-foreground mt-1">
          Integrations will appear here once they are configured.
        </p>
      </div>
    </div>
  );
}

// ─── IntegrationsComponent ────────────────────────────────────────────────────

/**
 * Main integrations marketplace component.
 *
 * - Reads `?slack=connected` / `?slack=error` from the URL on mount and shows
 *   a toast (these params are set by the Slack OAuth callback redirect).
 * - Fetches the integration list via GET /integrations.
 * - Renders a responsive grid of IntegrationCardView cards.
 */
export default function IntegrationsComponent() {
  const [loading, setLoading] = useState(true);
  const [integrations, setIntegrations] = useState<IntegrationCard[]>([]);

  // ── Slack OAuth callback toast ─────────────────────────────────────────────

  useEffect(() => {
    if (typeof window === "undefined") return;
    const params = new URLSearchParams(window.location.search);
    const slackResult = params.get("slack");

    if (slackResult === "connected") {
      toast.success("Slack connected successfully.");
    } else if (slackResult === "error") {
      toast.error("Slack connection failed. Please try again.");
    }

    if (slackResult) {
      // Clean up the query param from the URL without a page reload
      const clean = new URL(window.location.href);
      clean.searchParams.delete("slack");
      window.history.replaceState({}, "", clean.toString());
    }
  }, []);

  // ── Data fetch ─────────────────────────────────────────────────────────────

  const fetchIntegrations = useCallback(async () => {
    setLoading(true);
    try {
      const data = await listIntegrations();
      setIntegrations(data.items);
    } catch (err: unknown) {
      if (err instanceof AppApiError) {
        toast.error(err.message);
      } else {
        toast.error("Failed to load integrations. Please try again.");
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void fetchIntegrations();
  }, [fetchIntegrations]);

  // ── Render ─────────────────────────────────────────────────────────────────

  return (
    <div className="space-y-6 p-6 bg-[#fefeff] dark:bg-transparent">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="p-2.5 bg-card dark:bg-[#1c1c1b] rounded-lg border border-border/50">
            <svg
              className="w-6 h-6 text-foreground"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
              aria-hidden="true"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={1.5}
                d="M13 10V3L4 14h7v7l9-11h-7z"
              />
            </svg>
          </div>
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-foreground dark:text-white">
              Integrations
            </h1>
            <p className="text-xs text-muted-foreground mt-0.5">
              Connect your workspace to third-party services.
            </p>
          </div>
        </div>

        {/* Refresh button */}
        <Button
          variant="outline"
          size="icon"
          className="w-10 h-10 rounded-lg dark:bg-[#10100f] dark:border-border/50 shrink-0"
          onClick={() => void fetchIntegrations()}
          disabled={loading}
          aria-label="Refresh integrations"
        >
          <svg
            className={`w-4 h-4 text-muted-foreground ${loading ? "animate-spin" : ""}`}
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
            aria-hidden="true"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"
            />
          </svg>
        </Button>
      </div>

      {/* Grid */}
      {loading ? (
        <GridSkeleton />
      ) : integrations.length === 0 ? (
        <EmptyState />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {integrations.map((card) => (
            <IntegrationCardView
              key={card.kind}
              card={card}
              onRefresh={() => void fetchIntegrations()}
            />
          ))}
        </div>
      )}
    </div>
  );
}
