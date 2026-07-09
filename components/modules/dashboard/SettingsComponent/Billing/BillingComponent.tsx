"use client";

import React, { useCallback, useEffect, useState } from "react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";

import {
  AppApiError,
  getBillingSummary,
  openBillingPortal,
  setAutoRecharge,
} from "@/lib/billing/api";
import type { BillingSummary } from "@/lib/billing/types";

import PlanSummary from "./PlanSummary";
import CreditBalance from "./CreditBalance";
import BillingMethod from "./BillingMethod";
import InvoiceComponent from "./InvoiceComponent";
import PlanSelectDialog from "./PlanSelectDialog";
import CreditPackDialog from "./CreditPackDialog";
import { mapCredits, mapInvoices, mapMethods, mapPlan } from "./mappers";

const BillingComponent = () => {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [summary, setSummary] = useState<BillingSummary | null>(null);
  const [upgradeOpen, setUpgradeOpen] = useState(false);
  const [creditsOpen, setCreditsOpen] = useState(false);

  // ── ?checkout=success|cancel toast on return from Stripe Checkout ──────────
  useEffect(() => {
    if (typeof window === "undefined") return;
    const params = new URLSearchParams(window.location.search);
    const checkout = params.get("checkout");
    if (checkout === "success") toast.success("Subscription updated. Thanks!");
    else if (checkout === "cancel") toast("Checkout canceled.");
    if (checkout) {
      params.delete("checkout");
      const url = new URL(window.location.href);
      url.search = params.toString();
      window.history.replaceState({}, "", url.toString());
    }
  }, []);

  // ── ?credits=success|cancel toast on return from Stripe Checkout ───────────
  useEffect(() => {
    if (typeof window === "undefined") return;
    const params = new URLSearchParams(window.location.search);
    const credits = params.get("credits");
    if (credits === "success") toast.success("Credits added.");
    else if (credits === "cancel") toast("Purchase canceled.");
    if (credits) {
      params.delete("credits");
      const url = new URL(window.location.href);
      url.search = params.toString();
      window.history.replaceState({}, "", url.toString());
    }
  }, []);

  // ── Summary fetch ─────────────────────────────────────────────────────────
  const fetchSummary = useCallback(async () => {
    setLoading(true);
    try {
      const res = await getBillingSummary();
      setSummary(res);
      setError(false);
    } catch (err: unknown) {
      setError(true);
      if (err instanceof AppApiError) toast.error(err.message);
      else toast.error("Failed to load billing details.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void fetchSummary();
  }, [fetchSummary]);

  // Cancel / Resume subscription and all payment-method management happen in
  // the Stripe-hosted billing portal — the backend exposes no dedicated
  // endpoints for those, by design (STORY-058).
  const goToPortal = useCallback(async () => {
    try {
      const { url } = await openBillingPortal();
      window.location.href = url;
    } catch (err: unknown) {
      if (err instanceof AppApiError) toast.error(err.message);
      else toast.error("Could not open the billing portal.");
    }
  }, []);

  // Auto-recharge on/off. Enabling defaults to the smallest pack (100
  // credits); disabling clears the saved pack size (STORY-057).
  const handleToggleAutoRecharge = useCallback(
    async (enabled: boolean) => {
      try {
        await setAutoRecharge({ enabled, pack_size: enabled ? 100 : null });
        await fetchSummary();
      } catch (err: unknown) {
        if (err instanceof AppApiError) toast.error(err.message);
        else toast.error("Could not update auto-recharge.");
      }
    },
    [fetchSummary]
  );

  const handleOpenInvoice = (id: string) => {
    const inv = summary?.invoices.find((i) => i.id === id);
    if (inv?.pdf_url) {
      window.open(inv.pdf_url, "_blank", "noopener,noreferrer");
    } else {
      toast.error("Invoice PDF is not available yet.");
    }
  };

  if (loading) {
    return (
      <div className="space-y-6 sm:space-y-8 max-w-5xl">
        <Skeleton className="h-48 rounded-3xl" />
        <Skeleton className="h-40 rounded-3xl" />
        <Skeleton className="h-40 rounded-3xl" />
      </div>
    );
  }

  if (error || !summary) {
    return (
      <div className="max-w-5xl rounded-3xl border border-border dark:border-white/10 bg-white dark:bg-[#111110] p-8 text-center">
        <p className="mb-4 text-sm text-muted-foreground">
          We couldn&apos;t load your billing details.
        </p>
        <Button variant="outline" onClick={() => void fetchSummary()}>
          Retry
        </Button>
      </div>
    );
  }

  const plan = mapPlan(summary.plan);
  const methods = mapMethods(summary.methods);
  const invoices = mapInvoices(summary.invoices);

  return (
    <div className="space-y-6 sm:space-y-8 max-w-5xl">
      <PlanSummary
        plan={plan}
        onUpgrade={() => setUpgradeOpen(true)}
        onCancel={() => void goToPortal()}
        onResume={() => void goToPortal()}
      />

      {summary.credits && (
        <CreditBalance
          balance={mapCredits(summary.credits)}
          onBuyCredits={() => setCreditsOpen(true)}
          onToggleAutoRecharge={(enabled) => void handleToggleAutoRecharge(enabled)}
        />
      )}

      <BillingMethod
        methods={methods}
        onAdd={() => void goToPortal()}
        onSetPrimary={() => void goToPortal()}
        onEditCard={() => void goToPortal()}
        onRemoveCard={() => void goToPortal()}
      />

      <InvoiceComponent
        invoices={invoices}
        onViewInvoice={handleOpenInvoice}
        onDownloadInvoice={handleOpenInvoice}
      />

      <PlanSelectDialog open={upgradeOpen} onOpenChange={setUpgradeOpen} />
      <CreditPackDialog open={creditsOpen} onOpenChange={setCreditsOpen} />
    </div>
  );
};

export default BillingComponent;
