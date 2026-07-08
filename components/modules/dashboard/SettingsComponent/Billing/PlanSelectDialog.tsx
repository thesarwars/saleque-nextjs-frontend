"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import { toast } from "sonner";
import { Check } from "lucide-react";

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";

import { AppApiError, getPlanCatalog, startSubscriptionCheckout } from "@/lib/billing/api";
import type { BillingCycle, PlanCatalogItem, PlanId } from "@/lib/billing/types";
import { PLAN_FEATURES } from "./planFeatures";

interface PlanSelectDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

// Render order for the plan cards.
const PLAN_ORDER: PlanId[] = ["silver", "gold"];
const CYCLES: { id: BillingCycle; label: string }[] = [
  { id: "monthly", label: "Monthly" },
  { id: "yearly", label: "Yearly" },
];

type PlanCycleMap = Partial<Record<BillingCycle, PlanCatalogItem>>;

function priceLabel(cents: number, currency: string): string {
  return new Intl.NumberFormat("en-US", { style: "currency", currency }).format(cents / 100);
}

/** Yearly discount vs paying 12× the monthly price, or null when N/A. */
function yearlySavingsPct(entry: PlanCycleMap): number | null {
  const m = entry.monthly;
  const y = entry.yearly;
  if (!m || !y || m.price_cents <= 0) return null;
  const full = m.price_cents * 12;
  if (y.price_cents >= full) return null;
  return Math.round((1 - y.price_cents / full) * 100);
}

/**
 * Upgrade / plan-change dialog. Loads the plan catalog (GET /billing/plans)
 * when opened. A Monthly/Yearly tab switches all plan prices; each plan card
 * lists its features and is selectable; Continue redirects the browser to
 * Stripe Checkout (POST /billing/checkout/subscription).
 */
export default function PlanSelectDialog({ open, onOpenChange }: PlanSelectDialogProps) {
  const [loading, setLoading] = useState(true);
  const [items, setItems] = useState<PlanCatalogItem[]>([]);
  const [cycle, setCycle] = useState<BillingCycle>("monthly");
  const [selectedPlan, setSelectedPlan] = useState<PlanId | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const fetchCatalog = useCallback(async () => {
    setLoading(true);
    try {
      const res = await getPlanCatalog();
      setItems(res.plans);
    } catch (err: unknown) {
      if (err instanceof AppApiError) toast.error(err.message);
      else toast.error("Failed to load plans.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (open) void fetchCatalog();
  }, [open, fetchCatalog]);

  // plan_id -> { monthly, yearly } for the current catalog.
  const byPlan = useMemo(() => {
    const map = new Map<PlanId, PlanCycleMap>();
    for (const it of items) {
      const entry = map.get(it.plan_id) ?? {};
      entry[it.cycle] = it;
      map.set(it.plan_id, entry);
    }
    return map;
  }, [items]);

  // Best yearly saving across plans, for the Yearly tab badge.
  const bestYearlySavings = useMemo(() => {
    let best = 0;
    for (const entry of byPlan.values()) {
      const pct = yearlySavingsPct(entry);
      if (pct && pct > best) best = pct;
    }
    return best || null;
  }, [byPlan]);

  async function handleContinue() {
    if (!selectedPlan) return;
    setSubmitting(true);
    try {
      const { url } = await startSubscriptionCheckout({ plan_id: selectedPlan, cycle });
      window.location.href = url;
    } catch (err: unknown) {
      setSubmitting(false);
      if (err instanceof AppApiError) toast.error(err.message);
      else toast.error("Could not start checkout.");
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle>Choose a plan</DialogTitle>
          <DialogDescription>
            Pick a plan and billing cycle to continue to secure checkout.
          </DialogDescription>
        </DialogHeader>

        {/* Monthly / Yearly tabs */}
        <div className="flex justify-center">
          <div
            role="tablist"
            aria-label="Billing cycle"
            className="inline-flex rounded-full border border-border dark:border-white/10 bg-muted/40 dark:bg-white/5 p-1"
          >
            {CYCLES.map((c) => {
              const active = cycle === c.id;
              return (
                <button
                  key={c.id}
                  role="tab"
                  type="button"
                  aria-selected={active}
                  onClick={() => setCycle(c.id)}
                  className={cn(
                    "flex items-center gap-2 rounded-full px-5 h-9 text-sm font-bold transition-all",
                    active
                      ? "bg-[#f8a982] text-black shadow-sm"
                      : "text-muted-foreground hover:text-foreground dark:hover:text-white"
                  )}
                >
                  {c.label}
                  {c.id === "yearly" && bestYearlySavings && (
                    <span
                      className={cn(
                        "rounded px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wider",
                        active ? "bg-black/15 text-black" : "bg-green-500/10 text-green-500"
                      )}
                    >
                      Save {bestYearlySavings}%
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Skeleton className="h-72 rounded-2xl" />
            <Skeleton className="h-72 rounded-2xl" />
          </div>
        ) : items.length === 0 ? (
          <p className="py-6 text-center text-sm text-muted-foreground">
            No plans are available right now.
          </p>
        ) : (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            {PLAN_ORDER.map((planId) => {
              const item = byPlan.get(planId)?.[cycle];
              if (!item) return null;
              const copy = PLAN_FEATURES[planId];
              const isSelected = selectedPlan === planId;
              const isRecommended = Boolean(copy?.badge);
              return (
                <button
                  key={planId}
                  type="button"
                  aria-pressed={isSelected}
                  onClick={() => setSelectedPlan(planId)}
                  className={cn(
                    "flex flex-col rounded-2xl border p-5 text-left transition-all",
                    isSelected
                      ? "border-[#f8a982] bg-[#f8a982]/10 ring-1 ring-[#f8a982]"
                      : isRecommended
                        ? "border-[#f8a982]/40 hover:border-[#f8a982]/70"
                        : "border-border dark:border-white/10 hover:border-[#f8a982]/50"
                  )}
                >
                  <div className="mb-1 flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="text-base font-bold text-foreground dark:text-white">
                        {item.name}
                      </span>
                      {copy?.badge && (
                        <span className="rounded-full bg-[#f8a982] px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-black">
                          {copy.badge}
                        </span>
                      )}
                    </div>
                    <span
                      className={cn(
                        "flex h-5 w-5 items-center justify-center rounded-full border transition-all",
                        isSelected
                          ? "border-[#f8a982] bg-[#f8a982] text-black"
                          : "border-border dark:border-white/20"
                      )}
                      aria-hidden
                    >
                      {isSelected && <Check size={13} strokeWidth={3} />}
                    </span>
                  </div>

                  <div className="mb-1 flex items-baseline gap-1">
                    <span className="text-2xl font-bold text-foreground dark:text-white">
                      {priceLabel(item.price_cents, item.currency)}
                    </span>
                    <span className="text-sm font-medium text-muted-foreground">
                      /{cycle === "yearly" ? "yr" : "mo"}
                    </span>
                  </div>

                  {copy?.tagline && (
                    <p className="mb-4 text-xs text-muted-foreground">{copy.tagline}</p>
                  )}

                  <ul className="space-y-2">
                    {copy?.features.map((f) => (
                      <li key={f} className="flex items-start gap-2 text-sm text-foreground dark:text-white/90">
                        <Check
                          size={16}
                          className="mt-0.5 shrink-0 text-green-500"
                          strokeWidth={2.5}
                        />
                        <span>{f}</span>
                      </li>
                    ))}
                  </ul>
                </button>
              );
            })}
          </div>
        )}

        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)} disabled={submitting}>
            Cancel
          </Button>
          <Button
            onClick={() => void handleContinue()}
            disabled={!selectedPlan || submitting || loading}
            className="border-none bg-[#f8a982] text-black hover:bg-[#f8a982]/90"
          >
            {submitting ? "Redirecting…" : "Continue to checkout"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
