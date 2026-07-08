"use client";

import React, { useCallback, useEffect, useState } from "react";
import { toast } from "sonner";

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

interface PlanSelectDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

type SelectionKey = `${PlanId}:${BillingCycle}`;

// Render order for the plan cards.
const PLAN_ORDER: PlanId[] = ["silver", "gold"];
const CYCLE_ORDER: BillingCycle[] = ["monthly", "yearly"];

function priceLabel(cents: number, currency: string): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency,
  }).format(cents / 100);
}

/**
 * Upgrade / plan-change dialog. Loads the plan catalog (GET /billing/plans)
 * when opened, lets the user pick a plan + billing cycle, then redirects the
 * browser to Stripe Checkout (POST /billing/checkout/subscription).
 */
export default function PlanSelectDialog({ open, onOpenChange }: PlanSelectDialogProps) {
  const [loading, setLoading] = useState(true);
  const [items, setItems] = useState<PlanCatalogItem[]>([]);
  const [selected, setSelected] = useState<SelectionKey | null>(null);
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

  async function handleContinue() {
    if (!selected) return;
    const [plan_id, cycle] = selected.split(":") as [PlanId, BillingCycle];
    setSubmitting(true);
    try {
      const { url } = await startSubscriptionCheckout({ plan_id, cycle });
      window.location.href = url;
    } catch (err: unknown) {
      setSubmitting(false);
      if (err instanceof AppApiError) toast.error(err.message);
      else toast.error("Could not start checkout.");
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle>Choose a plan</DialogTitle>
          <DialogDescription>
            Select a plan and billing cycle to continue to secure checkout.
          </DialogDescription>
        </DialogHeader>

        {loading ? (
          <div className="space-y-3">
            <Skeleton className="h-24 rounded-2xl" />
            <Skeleton className="h-24 rounded-2xl" />
          </div>
        ) : items.length === 0 ? (
          <p className="py-6 text-center text-sm text-muted-foreground">
            No plans are available right now.
          </p>
        ) : (
          <div className="space-y-3">
            {PLAN_ORDER.map((planId) => {
              const planItems = items.filter((i) => i.plan_id === planId);
              if (planItems.length === 0) return null;
              const name = planItems[0].name;
              return (
                <div
                  key={planId}
                  className="rounded-2xl border border-border dark:border-white/10 p-4"
                >
                  <p className="mb-3 text-sm font-bold text-foreground dark:text-white">
                    {name}
                  </p>
                  <div className="grid grid-cols-2 gap-3">
                    {CYCLE_ORDER.map((cycle) => {
                      const item = planItems.find((i) => i.cycle === cycle);
                      if (!item) return null;
                      const key: SelectionKey = `${planId}:${cycle}`;
                      const isSelected = selected === key;
                      return (
                        <button
                          key={cycle}
                          type="button"
                          onClick={() => setSelected(key)}
                          className={cn(
                            "flex flex-col items-start gap-1 rounded-xl border p-3 text-left transition-all",
                            isSelected
                              ? "border-[#f8a982] bg-[#f8a982]/10"
                              : "border-border dark:border-white/10 hover:border-[#f8a982]/50"
                          )}
                        >
                          <span className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
                            {cycle}
                          </span>
                          <span className="text-base font-bold text-foreground dark:text-white">
                            {priceLabel(item.price_cents, item.currency)}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>
        )}

        <DialogFooter>
          <Button
            variant="outline"
            onClick={() => onOpenChange(false)}
            disabled={submitting}
          >
            Cancel
          </Button>
          <Button
            onClick={() => void handleContinue()}
            disabled={!selected || submitting || loading}
            className="border-none bg-[#f8a982] text-black hover:bg-[#f8a982]/90"
          >
            {submitting ? "Redirecting…" : "Continue to checkout"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
