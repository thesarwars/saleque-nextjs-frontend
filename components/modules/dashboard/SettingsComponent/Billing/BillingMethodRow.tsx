"use client";


import Image from "next/image";
import { Wallet } from "lucide-react";
import { TBillingMethod } from "./types";


interface BillingMethodRowProps {
  method: TBillingMethod;
  onSetPrimary?: (id: string) => void;
  onEdit?: (method: TBillingMethod) => void;
  onRemove?: (id: string) => void;
}

const BillingMethodRow = ({ method, onSetPrimary, onEdit, onRemove }: BillingMethodRowProps) => {
  const isMastercard = method.type.toLowerCase().includes("master");
  const logoSrc = isMastercard ? "/assets/mastercard.png" : "/assets/visa1.png";

  return (
    <div className="flex items-center justify-between gap-4 p-4 rounded-2xl bg-muted/20 dark:bg-white/5 border border-border dark:border-white/10 group transition-all hover:bg-muted/30 dark:hover:bg-white/10">
      <div className="flex items-center gap-4">
        <div className="relative w-12 h-8 rounded-lg bg-white dark:bg-black/40 border border-border dark:border-white/10 flex items-center justify-center p-1 overflow-hidden shrink-0">
          {method.isCard ? (
            <Image
              src={logoSrc}
              alt={method.type}
              width={32}
              height={20}
              className="object-contain"
            />
          ) : (
            <Wallet className="w-4 h-4 text-muted-foreground dark:text-white/60" />
          )}
        </div>
        <div className="flex items-center gap-3">
          <span className="text-sm font-bold text-foreground dark:text-white tracking-widest">
            {method.cardNumber}
          </span>
          {method.isPrimary && (
            <span className="px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider bg-green-500/10 text-green-500">
              Primary
            </span>
          )}
        </div>
      </div>

      <div className="flex items-center gap-4 opacity-0 group-hover:opacity-100 sm:opacity-100 transition-opacity">
        {!method.isPrimary && (
          <>
            <button 
              onClick={() => onSetPrimary?.(method.id)}
              className="text-[10px] font-bold text-green-500 hover:text-green-400 transition-colors uppercase"
            >
              Set as Primary
            </button>
            <span className="text-white/20 hidden sm:inline">|</span>
          </>
        )}
        <button 
          onClick={() => onEdit?.(method)}
          className="text-[10px] font-bold text-muted-foreground hover:text-foreground dark:hover:text-white transition-colors uppercase"
        >
          Edit
        </button>
        {!method.isPrimary && (
          <>
            <span className="text-white/20 hidden sm:inline">|</span>
            <button 
              onClick={() => onRemove?.(method.id)}
              className="text-[10px] font-bold text-red-500 hover:text-red-400 transition-colors uppercase"
            >
              Remove
            </button>
          </>
        )}
      </div>
    </div>
  );
};

export default BillingMethodRow;
