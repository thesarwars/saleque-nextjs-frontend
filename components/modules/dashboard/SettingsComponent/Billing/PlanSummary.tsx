"use client";

import { Button } from "@/components/ui/button";
import { TPlan } from "./types";



interface PlanSummaryProps {
  plan: TPlan;
  onCancel?: () => void;
  onUpgrade?: () => void;
  onResume?: () => void;
}

const PlanSummary = ({ plan, onCancel, onUpgrade, onResume }: PlanSummaryProps) => {
  const isCanceled = plan.status === "canceled";

  return (
    <div className="p-4 sm:p-6 rounded-3xl bg-white dark:bg-[#111110] border border-border dark:border-white/10 shadow-sm overflow-hidden">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8 pb-6 border-b border-border dark:border-white/10">
        <div className="flex items-center gap-3">
          <h4 className="text-xl font-bold text-foreground dark:text-white">
            Plan Summary
          </h4>
          {isCanceled && (
            <span className="px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider bg-red-500/10 text-red-500">
              Canceled
            </span>
          )}
        </div>
        <div className="flex items-center gap-3 w-full sm:w-auto">
          {!plan.isFree &&
            (isCanceled ? (
              <Button
                variant="outline"
                onClick={onResume}
                className="flex-1 sm:flex-none justify-center bg-white dark:bg-white text-black dark:text-black hover:bg-white/90 dark:hover:bg-white/90 rounded-xl px-4 sm:px-6 h-10 text-sm font-bold transition-all border-none"
              >
                Resume Subscription
              </Button>
            ) : (
              <Button
                variant="outline"
                onClick={onCancel}
                className="flex-1 sm:flex-none justify-center bg-transparent hover:bg-red-500/10 text-red-500 border-red-500/50 hover:border-red-500 rounded-xl px-4 sm:px-6 h-10 text-sm font-bold transition-all"
              >
                Cancel Plan
              </Button>
            ))}
          <Button
            onClick={onUpgrade}
            className="flex-1 sm:flex-none justify-center bg-[#f8a982] hover:bg-[#f8a982]/90 text-black rounded-xl px-4 sm:px-6 h-10 text-sm font-bold transition-all shadow-lg active:scale-95 border-none"
          >
            Upgrade Plan
          </Button>
        </div>
      </div>

      <div className="overflow-x-auto scrollbar-thin pb-4">
        <div className="flex items-start justify-between min-w-[900px] divide-x divide-border dark:divide-white/10">
          <div className="flex-1 min-w-[200px] pr-8">
            <PlanRow label="Plan Type" value={plan.name} />
          </div>
          <div className="flex-1 min-w-[200px] px-10">
            <PlanRow label="Price" value={`$${plan.price}`} />
          </div>
          <div className="flex-1 min-w-[260px] px-10">
            <PlanRow
              label="Payment Cycle"
              value={plan.cycle}
              action={
                !isCanceled && !plan.isFree && plan.cycle === "Monthly"
                  ? { label: "Switch to Yearly", onClick: onUpgrade ?? (() => {}) }
                  : undefined
              }
            />
          </div>
          <div className="flex-1 min-w-[200px] pl-12">
            <PlanRow 
              label={isCanceled ? "Cancelation Date" : "Next Billing"} 
              value={plan.nextBilling} 
            />
          </div>
        </div>
      </div>
    </div>
  );
};

const PlanRow = ({ 
  label, 
  value, 
  action,
}: { 
  label: string; 
  value: string; 
  action?: { label: string; onClick: () => void };
}) => (
  <div className="space-y-1 group">
    <div className="flex items-center gap-3">
      <span className="text-lg font-bold text-foreground dark:text-white group-hover:text-[#f8a982] transition-colors whitespace-nowrap">
        {value}
      </span>
      {action && (
        <button 
          onClick={action.onClick}
          className="text-[9px] font-bold text-green-500 hover:text-green-400 transition-colors uppercase whitespace-nowrap px-2 py-1 rounded bg-green-500/10 border border-green-500/20"
        >
          {action.label}
        </button>
      )}
    </div>
    <p className="text-xs text-muted-foreground font-medium uppercase tracking-wider">
      {label}
    </p>
  </div>
);

export default PlanSummary;
