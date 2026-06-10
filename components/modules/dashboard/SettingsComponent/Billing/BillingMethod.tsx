"use client";

import React from "react";
import { Button } from "@/components/ui/button";
import { Plus } from "lucide-react";
import { TBillingMethod } from "./BillingDemoData";
import BillingMethodRow from "./BillingMethodRow";

interface BillingMethodProps {
  methods: TBillingMethod[];
  onAdd?: () => void;
  onSetPrimary?: (id: string) => void;
  onEditCard?: (method: TBillingMethod) => void;
  onRemoveCard?: (id: string) => void;
}

const BillingMethod = ({ 
  methods, 
  onAdd, 
  onSetPrimary, 
  onEditCard, 
  onRemoveCard 
}: BillingMethodProps) => {
  return (
    <div className="p-4 sm:p-6 rounded-3xl bg-white dark:bg-[#111110] border border-border dark:border-white/10 shadow-sm overflow-hidden">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8 pb-6 border-b border-border dark:border-white/10">
        <h4 className="text-xl font-bold text-foreground dark:text-white">
          Billing Method
        </h4>
        <Button
          onClick={onAdd}
          className="w-full sm:w-auto justify-center bg-[#f8a982] hover:bg-[#f8a982]/90 text-black rounded-xl px-4 sm:px-6 h-10 text-sm font-bold transition-all shadow-lg active:scale-95 border-none"
        >
          <Plus size={18} className="mr-2" />
          Add Billing Method
        </Button>
      </div>

      <div className="overflow-x-auto scrollbar-thin pb-4">
        <div className="space-y-4 min-w-[700px]">
          {methods.map((method) => (
            <BillingMethodRow 
              key={method.id} 
              method={method} 
              onSetPrimary={onSetPrimary}
              onEdit={onEditCard}
              onRemove={onRemoveCard}
            />
          ))}
        </div>
        {methods.length === 0 && (
          <div className="text-center py-8 border-2 border-dashed border-border dark:border-white/10 rounded-2xl bg-muted/5">
            <p className="text-muted-foreground font-medium small">No billing methods saved.</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default BillingMethod;
