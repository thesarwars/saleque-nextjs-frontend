"use client";

import React from "react";
import InvoiceSVGComponent from "@/public/assets/saleque-icons/Invoice";
import EyeShowSVGComponent from "@/public/assets/saleque-icons/EyeShow";
import DownloadSVGComponent from "@/public/assets/saleque-icons/Download";
import { TInvoice } from "./types";
import { cn } from "@/lib/utils";

interface InvoiceListRowProps {
  invoice: TInvoice;
  onView?: (id: string) => void;
  onDownload?: (id: string) => void;
}

const InvoiceListRow = ({ invoice, onView, onDownload }: InvoiceListRowProps) => {
  const isUpcoming = invoice.status === "Scheduled";
  const isPaid = invoice.status === "Paid";
  const badgeClass = isPaid
    ? "bg-green-500/10 text-green-500"
    : isUpcoming
      ? "bg-orange-500/10 text-orange-500"
      : invoice.status === "Refunded"
        ? "bg-muted text-muted-foreground"
        : "bg-red-500/10 text-red-500";

  return (
    <div className="flex items-center justify-between gap-4 p-4 rounded-2xl bg-muted/20 dark:bg-white/5 border border-border dark:border-white/10 group transition-all hover:bg-muted/30 dark:hover:bg-white/10">
      <div className="flex items-center gap-4 flex-1">
        <div className="flex items-center justify-center w-10 h-10 rounded-xl bg-background dark:bg-[#282827] border border-border dark:border-white/10 shrink-0">
          <InvoiceSVGComponent width={20} height={20} className="text-muted-foreground dark:text-white" />
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-0.5">
            {isUpcoming && (
              <span className="text-sm font-bold text-foreground dark:text-white">Upcoming:</span>
            )}
            <span className={cn("text-sm font-bold", isUpcoming ? "text-[#f8a982]" : "text-foreground dark:text-white")}>
              {invoice.date}
            </span>
          </div>
          <p className="text-xs text-muted-foreground font-medium uppercase tracking-wider">
            {invoice.invoiceNumber} • {invoice.description}
          </p>
        </div>
      </div>

      <div className="flex items-center gap-6">
        <div className="flex items-center gap-3">
          <span className="text-sm font-bold text-foreground dark:text-white">
            ${invoice.amount}
          </span>
          <span className={cn(
            "px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider",
            badgeClass
          )}>
            {invoice.status}
          </span>
        </div>
        
        <div className="flex items-center gap-2">
          <button 
            onClick={() => onView?.(invoice.id)}
            className="p-2 text-muted-foreground dark:text-white hover:text-[#f8a982] dark:hover:text-[#f8a982] transition-colors group/view"
            title="View Invoice"
          >
            <EyeShowSVGComponent width={18} height={18} className="transition-transform group-hover/view:scale-110" />
          </button>
          <button 
            onClick={() => onDownload?.(invoice.id)}
            className="p-2 text-muted-foreground dark:text-white hover:text-[#f8a982] dark:hover:text-[#f8a982] transition-colors group/download"
            title="Download Invoice"
          >
            <DownloadSVGComponent width={18} height={18} className="transition-transform group-hover/download:scale-110" />
          </button>
        </div>
      </div>
    </div>
  );
};

export default InvoiceListRow;
