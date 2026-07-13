"use client";

import React, { useState } from "react";
import Link from "next/link";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

import { Button } from "@/components/ui/button";
import { Can } from "@/components/shared/Can";

import {
  connectIntegration,
  disconnectIntegration,
  AppApiError,
} from "@/lib/integration/api";
import type { IntegrationCard as IntegrationCardData } from "@/lib/integration/types";
import { statusBadgeConfig } from "@/lib/integration/badges";

import SlackConfigPanel from "./SlackConfigPanel";
import StripeConfigPanel from "./StripeConfigPanel";

// ─── Integration logos (inline SVG / text avatars) ───────────────────────────

function SlackLogo() {
  return (
    <div className="w-10 h-10 rounded-lg bg-[#4A154B] flex items-center justify-center shrink-0">
      <svg
        className="w-6 h-6"
        viewBox="0 0 54 54"
        fill="none"
        aria-hidden="true"
      >
        <path
          d="M19.712.133a5.381 5.381 0 0 0-5.376 5.387 5.381 5.381 0 0 0 5.376 5.386h5.376V5.52A5.381 5.381 0 0 0 19.712.133m0 14.365H5.376A5.381 5.381 0 0 0 0 19.884a5.381 5.381 0 0 0 5.376 5.387h14.336a5.381 5.381 0 0 0 5.376-5.387 5.381 5.381 0 0 0-5.376-5.386"
          fill="#36C5F0"
        />
        <path
          d="M53.76 19.884a5.381 5.381 0 0 0-5.376-5.386 5.381 5.381 0 0 0-5.376 5.386v5.387h5.376a5.381 5.381 0 0 0 5.376-5.387m-14.336 0V5.52A5.381 5.381 0 0 0 34.048.133a5.381 5.381 0 0 0-5.376 5.387v14.364a5.381 5.381 0 0 0 5.376 5.387 5.381 5.381 0 0 0 5.376-5.387"
          fill="#2EB67D"
        />
        <path
          d="M34.048 54a5.381 5.381 0 0 0 5.376-5.387 5.381 5.381 0 0 0-5.376-5.386h-5.376v5.386A5.381 5.381 0 0 0 34.048 54m0-14.365h14.336a5.381 5.381 0 0 0 5.376-5.386 5.381 5.381 0 0 0-5.376-5.387H34.048a5.381 5.381 0 0 0-5.376 5.387 5.381 5.381 0 0 0 5.376 5.386"
          fill="#ECB22E"
        />
        <path
          d="M0 34.249a5.381 5.381 0 0 0 5.376 5.386 5.381 5.381 0 0 0 5.376-5.386v-5.387H5.376A5.381 5.381 0 0 0 0 34.249m14.336 0v14.364A5.381 5.381 0 0 0 19.712 54a5.381 5.381 0 0 0 5.376-5.387V34.249a5.381 5.381 0 0 0-5.376-5.387 5.381 5.381 0 0 0-5.376 5.387"
          fill="#E01E5A"
        />
      </svg>
    </div>
  );
}

function StripeLogo() {
  return (
    <div className="w-10 h-10 rounded-lg bg-[#635BFF] flex items-center justify-center shrink-0">
      <svg
        className="w-5 h-5 text-white"
        viewBox="0 0 24 24"
        fill="currentColor"
        aria-hidden="true"
      >
        <path d="M13.976 9.15c-2.172-.806-3.356-1.426-3.356-2.409 0-.831.683-1.305 1.901-1.305 2.227 0 4.515.858 6.09 1.631l.89-5.494C18.252.975 15.697 0 12.165 0 9.667 0 7.589.654 6.104 1.872 4.56 3.147 3.757 4.992 3.757 7.218c0 4.039 2.467 5.76 6.476 7.219 2.585.92 3.445 1.574 3.445 2.583 0 .98-.84 1.545-2.354 1.545-1.875 0-4.965-.921-6.99-2.109l-.9 5.555C5.175 22.99 8.385 24 11.714 24c2.641 0 4.843-.624 6.328-1.813 1.664-1.305 2.525-3.236 2.525-5.732 0-4.128-2.524-5.851-6.591-7.305z" />
      </svg>
    </div>
  );
}

function GoogleLogo() {
  return (
    <div className="w-10 h-10 rounded-lg bg-white border border-border/50 flex items-center justify-center shrink-0">
      <svg
        className="w-5 h-5"
        viewBox="0 0 24 24"
        aria-hidden="true"
      >
        <path
          d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
          fill="#4285F4"
        />
        <path
          d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
          fill="#34A853"
        />
        <path
          d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
          fill="#FBBC05"
        />
        <path
          d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
          fill="#EA4335"
        />
      </svg>
    </div>
  );
}

function IntegrationLogo({ kind }: { kind: IntegrationCardData["kind"] }) {
  if (kind === "slack") return <SlackLogo />;
  if (kind === "stripe") return <StripeLogo />;
  return <GoogleLogo />;
}

// Non-connectable integrations are managed from another settings page rather
// than via Connect/Disconnect here.
const MANAGE_LINKS: Partial<
  Record<IntegrationCardData["kind"], { href: string; label: string }>
> = {
  stripe: { href: "/settings/billing", label: "Manage in Billing" },
  google: { href: "/settings/profile", label: "Manage in Profile" },
};

// ─── Props ────────────────────────────────────────────────────────────────────

interface Props {
  card: IntegrationCardData;
  onRefresh: () => void;
}

// ─── IntegrationCardView ──────────────────────────────────────────────────────

/**
 * Renders a single integration card in the marketplace grid.
 *
 * Displays: logo, name, category, status badge, description, external account
 * name (when connected), and action buttons (connect/disconnect, gated by RBAC).
 *
 * Non-connectable integrations (Stripe, Google) are managed from another
 * settings page and render a "Manage in <place>" link instead of
 * Connect/Disconnect, regardless of their connected status.
 *
 * For Slack (when connected) and Stripe, a "Details" toggle expands an inline
 * config panel. Google has no details panel.
 */
export default function IntegrationCardView({ card, onRefresh }: Props) {
  const [expanded, setExpanded] = useState(false);
  const [connecting, setConnecting] = useState(false);
  const [disconnecting, setDisconnecting] = useState(false);

  const isConnected = card.status === "connected";
  const isComingSoon = card.status === "coming_soon";

  // Determine whether the "Details" panel should be available
  const hasDetails =
    (card.kind === "slack" && isConnected) || card.kind === "stripe";

  const badge = statusBadgeConfig(card.status, card.degraded);

  // ── Connect handler ────────────────────────────────────────────────────────

  async function handleConnect() {
    setConnecting(true);
    try {
      const result = await connectIntegration(card.kind);
      if (result.auth_url) {
        // OAuth redirect — browser navigates away; no further state change needed
        window.location.href = result.auth_url;
      } else {
        toast.success(`${card.display_name} connected successfully.`);
        onRefresh();
      }
    } catch (err: unknown) {
      if (err instanceof AppApiError) {
        toast.error(err.message);
      } else {
        toast.error(`Failed to connect ${card.display_name}.`);
      }
      setConnecting(false);
    }
  }

  // ── Disconnect handler ─────────────────────────────────────────────────────

  async function handleDisconnect() {
    const confirmed = window.confirm(
      `Disconnect ${card.display_name}? This will stop all notifications and revoke access.`
    );
    if (!confirmed) return;
    setDisconnecting(true);
    try {
      await disconnectIntegration(card.kind);
      toast.success(`${card.display_name} disconnected.`);
      setExpanded(false);
      onRefresh();
    } catch (err: unknown) {
      if (err instanceof AppApiError) {
        toast.error(err.message);
      } else {
        toast.error(`Failed to disconnect ${card.display_name}.`);
      }
    } finally {
      setDisconnecting(false);
    }
  }

  // ── Render ─────────────────────────────────────────────────────────────────

  return (
    <div
      className={cn(
        "rounded-xl border border-border/50 bg-[#f9fafb] dark:bg-[#1c1c1b] overflow-hidden transition-all duration-200",
        isComingSoon && "opacity-70"
      )}
    >
      {/* ── Card body ─────────────────────────────────────────────────────── */}
      <div className="p-5 flex flex-col gap-3">
        {/* Top row: logo + name/category + status badge */}
        <div className="flex items-start gap-3">
          <IntegrationLogo kind={card.kind} />

          <div className="flex-1 min-w-0">
            <div className="flex items-start justify-between gap-2">
              <p className="text-sm font-semibold text-foreground leading-tight">
                {card.display_name}
              </p>
              {/* Status badge */}
              <span
                className={cn(
                  "inline-flex items-center rounded-full px-2 py-0.5 text-[10px] font-semibold shrink-0",
                  badge.className
                )}
              >
                {badge.label}
              </span>
            </div>
            <span className="text-[11px] text-muted-foreground capitalize">
              {card.category}
            </span>
          </div>
        </div>

        {/* Description */}
        <p className="text-xs text-muted-foreground leading-relaxed">
          {card.description}
        </p>

        {/* Connected account */}
        {isConnected && card.external_account_name && (
          <p className="text-xs text-muted-foreground">
            Connected as{" "}
            <span className="font-medium text-foreground">
              {card.external_account_name}
            </span>
          </p>
        )}

        {/* Action row */}
        <div className="flex items-center gap-2 flex-wrap pt-1">
          {isComingSoon ? (
            /* Kept for safety; no card currently uses "coming_soon" status. */
            <Button
              variant="outline"
              size="sm"
              disabled
              className="opacity-60 cursor-not-allowed"
            >
              Coming soon
            </Button>
          ) : !card.connectable ? (
            /* Not connectable (Stripe/Google): managed elsewhere — never
               shows Connect/Disconnect, regardless of connected status. */
            <Link
              href={MANAGE_LINKS[card.kind]?.href ?? "/settings"}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-foreground hover:underline underline-offset-2"
            >
              <svg
                className="w-3.5 h-3.5"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
                aria-hidden="true"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"
                />
              </svg>
              {MANAGE_LINKS[card.kind]?.label ?? "Manage"}
            </Link>
          ) : isConnected ? (
            /* Connected: Disconnect button (gated) */
            <Can perm="manage:integration:workspace">
              <Button
                variant="outline"
                size="sm"
                onClick={() => void handleDisconnect()}
                disabled={disconnecting}
                className="text-rose-600 border-rose-200 hover:bg-rose-50 dark:border-rose-900/40 dark:hover:bg-rose-950/20"
              >
                {disconnecting ? "Disconnecting…" : "Disconnect"}
              </Button>
            </Can>
          ) : (
            /* Disconnected + connectable: Connect button (gated) */
            <Can perm="manage:integration:workspace">
              <Button
                size="sm"
                onClick={() => void handleConnect()}
                disabled={connecting}
                className="bg-foreground text-background dark:bg-white dark:text-black hover:opacity-90"
              >
                {connecting ? "Connecting…" : "Connect"}
              </Button>
            </Can>
          )}

          {/* Details toggle — Slack (connected) and Stripe */}
          {hasDetails && (
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setExpanded((e) => !e)}
              className="ml-auto text-xs"
              aria-expanded={expanded}
            >
              {expanded ? "Hide details" : "Details"}
            </Button>
          )}
        </div>
      </div>

      {/* ── Expanded config panel ──────────────────────────────────────────── */}
      {expanded && hasDetails && (
        <div className="border-t border-border/50 bg-background dark:bg-[#111111] px-5 py-4">
          {card.kind === "slack" && (
            <SlackConfigPanel connected={isConnected} />
          )}
          {card.kind === "stripe" && <StripeConfigPanel />}
        </div>
      )}
    </div>
  );
}
