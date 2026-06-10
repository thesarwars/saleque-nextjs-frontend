"use client";

import React, { useState } from "react";
import { 
  initialPlan, 
  initialCreditBalance, 
  initialBillingMethods, 
  initialInvoices, 
  TPlan,
  TBillingMethod,

} from "./BillingDemoData";
import PlanSummary from "./PlanSummary";
import CreditBalance from "./CreditBalance";
import BillingMethod from "./BillingMethod";
import InvoiceComponent from "./InvoiceComponent";

const BillingComponent = () => {
  const [plan, setPlan] = useState<TPlan>(initialPlan);
  const [billingMethods, setBillingMethods] = useState<TBillingMethod[]>(initialBillingMethods);

  // --- Handlers ---

  const handleCancelPlan = () => {
    setPlan(prev => ({ ...prev, status: "canceled", nextBilling: "Oct 25, 2025" }));
  };

  const handleResumePlan = () => {
    setPlan(prev => ({ ...prev, status: "active", nextBilling: "Sep 25, 2025" }));
  };

  const handleUpgradePlan = () => {
    console.log("Upgrade plan clicked");
  };

  const handleBuyCredits = () => {
    console.log("Buy credits clicked");
  };

  const handleSetPrimaryMethod = (id: string) => {
    setBillingMethods(prev => prev.map(m => ({
      ...m,
      isPrimary: m.id === id
    })));
  };

  const handleRemoveMethod = (id: string) => {
    setBillingMethods(prev => prev.filter(m => m.id !== id));
  };

  return (
    <div className="space-y-6 sm:space-y-8 max-w-5xl">
      <PlanSummary 
        plan={plan} 
        onCancel={handleCancelPlan}
        onUpgrade={handleUpgradePlan}
        onResume={handleResumePlan}
      />

      <CreditBalance 
        balance={initialCreditBalance} 
        onBuyCredits={handleBuyCredits}
      />

      <BillingMethod 
        methods={billingMethods}
        onSetPrimary={handleSetPrimaryMethod}
        onRemoveCard={handleRemoveMethod}
      />

      <InvoiceComponent 
        invoices={initialInvoices}
      />
    </div>
  );
};

export default BillingComponent;
