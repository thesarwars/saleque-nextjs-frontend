"use client";

import React, { useCallback, useEffect, useState } from "react";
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

import { AppApiError, buyCredits, getCreditPacks } from "@/lib/billing/api";
import type { CreditPack } from "@/lib/billing/types";

interface CreditPackDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

function priceLabel(cents: number, currency: string): string {
  return new Intl.NumberFormat("en-US", { style: "currency", currency }).format(cents / 100);
}

/**
 * Credit-pack purchase dialog (STORY-057). Loads the credit-pack catalog
 * (GET /billing/credit-packs) when opened; each pack is a selectable card;
 * Continue redirects the browser to Stripe Checkout
 * (POST /billing/checkout/credits).
 */
export default function CreditPackDialog({ open, onOpenChange }: CreditPackDialogProps) {
  const [loading, setLoading] = useState(true);
  const [packs, setPacks] = useState<CreditPack[]>([]);
  const [selectedPack, setSelectedPack] = useState<number | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const fetchCatalog = useCallback(async () => {
    setLoading(true);
    try {
      const res = await getCreditPacks();
      setPacks(res.packs);
    } catch (err: unknown) {
      if (err instanceof AppApiError) toast.error(err.message);
      else toast.error("Failed to load credit packs.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (open) void fetchCatalog();
  }, [open, fetchCatalog]);

  async function handleContinue() {
    if (!selectedPack) return;
    setSubmitting(true);
    try {
      const { url } = await buyCredits({ pack: selectedPack });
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
          <DialogTitle>Buy more credits</DialogTitle>
          <DialogDescription>
            Pick a credit pack to continue to secure checkout.
          </DialogDescription>
        </DialogHeader>

        {loading ? (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <Skeleton className="h-28 rounded-2xl" />
            <Skeleton className="h-28 rounded-2xl" />
            <Skeleton className="h-28 rounded-2xl" />
          </div>
        ) : packs.length === 0 ? (
          <p className="py-6 text-center text-sm text-muted-foreground">
            No credit packs are available right now.
          </p>
        ) : (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            {packs.map((p) => {
              const isSelected = selectedPack === p.pack;
              return (
                <button
                  key={p.pack}
                  type="button"
                  aria-pressed={isSelected}
                  onClick={() => setSelectedPack(p.pack)}
                  className={cn(
                    "flex flex-col items-center gap-1 rounded-2xl border p-5 text-center transition-all",
                    isSelected
                      ? "border-[#f8a982] bg-[#f8a982]/10 ring-1 ring-[#f8a982]"
                      : "border-border dark:border-white/10 hover:border-[#f8a982]/50"
                  )}
                >
                  <span
                    className={cn(
                      "mb-1 flex h-5 w-5 items-center justify-center self-end rounded-full border transition-all",
                      isSelected
                        ? "border-[#f8a982] bg-[#f8a982] text-black"
                        : "border-border dark:border-white/20"
                    )}
                    aria-hidden
                  >
                    {isSelected && <Check size={13} strokeWidth={3} />}
                  </span>
                  <span className="text-lg font-bold text-foreground dark:text-white">
                    {p.credits} credits
                  </span>
                  <span className="text-sm font-medium text-muted-foreground">
                    {priceLabel(p.price_cents, p.currency)}
                  </span>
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
            disabled={!selectedPack || submitting || loading}
            className="border-none bg-[#f8a982] text-black hover:bg-[#f8a982]/90"
          >
            {submitting ? "Redirecting…" : "Continue to checkout"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
