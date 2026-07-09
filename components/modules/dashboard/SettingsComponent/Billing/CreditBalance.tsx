"use client";

import React, { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { TCreditBalance } from "./types";
import InfoSVGComponent from "@/public/assets/saleque-icons/Info";


interface CreditBalanceProps {
  balance: TCreditBalance;
  onBuyCredits?: () => void;
  onToggleAutoRecharge?: (enabled: boolean) => void;
}

const CreditBalance = ({ balance, onBuyCredits, onToggleAutoRecharge }: CreditBalanceProps) => {
  // Controlled by `balance.isAutoRechargeEnabled`, but held in local state so
  // the switch flips immediately while the parent re-fetches the summary.
  const [autoRecharge, setAutoRecharge] = useState(balance.isAutoRechargeEnabled);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setAutoRecharge(balance.isAutoRechargeEnabled);
  }, [balance.isAutoRechargeEnabled]);

  const handleToggleAutoRecharge = (enabled: boolean) => {
    setAutoRecharge(enabled);
    onToggleAutoRecharge?.(enabled);
  };

  return (
    <div className="p-4 sm:p-6 rounded-3xl bg-white dark:bg-[#111110] border border-border dark:border-white/10 shadow-sm overflow-hidden">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8 pb-6 border-b border-border dark:border-white/10">
        <h4 className="text-xl font-bold text-foreground dark:text-white">
          Credit Balance
        </h4>
        <Button
          onClick={onBuyCredits}
          style={{ background: 'linear-gradient(90deg, #FF5E15 0%, #F42AA4 50%, #576BFF 100%)' }}
          className="w-full sm:w-auto justify-center text-white rounded-xl px-4 sm:px-6 h-10 text-sm font-bold transition-all shadow-lg active:scale-95 border-none hover:opacity-90"
        >
          Buy More Credits
        </Button>
      </div>

      <div className="overflow-x-auto scrollbar-thin pb-4 mb-8">
        <div className="flex items-start min-w-[500px] divide-x divide-border dark:divide-white/10">
          <div className="flex-1 pr-8">
            <CreditRow 
              label="Monthly Free Credits" 
              used={balance.monthlyFreeUsed} 
              total={balance.monthlyFreeTotal} 
            />
          </div>
          <div className="flex-1 pl-10">
            <CreditRow 
              label="Addition Credits" 
              used={balance.additionalCreditsUsed} 
              total={balance.additionalCreditsTotal} 
            />
          </div>
        </div>
      </div>

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 rounded-2xl bg-muted/5 dark:bg-white/5 border border-dashed border-border dark:border-white/10">
        <div className="flex items-start gap-3">
          <div className="mt-0.5">
            <InfoSVGComponent width={18} height={18} className="text-muted-foreground" />
          </div>
          <p className="text-sm text-muted-foreground max-w-md">
            {autoRecharge
              ? "Auto recharge is enabled. We'll automatically add credits when your balance runs low."
              : "Auto recharge is disabled. Enable it to automatically add credits when your balance runs low."}
          </p>
        </div>
        <Switch
          checked={autoRecharge}
          onCheckedChange={handleToggleAutoRecharge}
          aria-label="Auto recharge"
          className="data-[state=checked]:bg-[#f8a982] dark:data-[state=checked]:bg-[#f8a982] data-[state=checked]:border-[#f8a982] dark:[&_[data-slot=switch-thumb]]:bg-white"
        />
      </div>
    </div>
  );
};

const CreditRow = ({ 
  label, 
  used, 
  total,
}: { 
  label: string; 
  used: number; 
  total: number;
}) => (
  <div className="space-y-1">
    <div className="flex items-center gap-2 mb-1">
      <span className="text-lg font-bold text-foreground dark:text-white">
        {used}
      </span>
      <span className="text-lg font-medium text-muted-foreground">
        /{total}
      </span>
    </div>
    <div className="flex items-center gap-2">
      <p className="text-xs text-muted-foreground font-medium uppercase tracking-wider">
        {label}
      </p>
      <InfoSVGComponent width={16} height={16} />
    </div>
  </div>
);

export default CreditBalance;
