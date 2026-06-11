"use client";


import { TInvoice } from "./BillingDemoData";
import InvoiceListRow from "./InvoiceListRow";

interface InvoiceComponentProps {
  invoices: TInvoice[];
  onViewInvoice?: (id: string) => void;
  onDownloadInvoice?: (id: string) => void;
}

const InvoiceComponent = ({ invoices, onViewInvoice, onDownloadInvoice }: InvoiceComponentProps) => {
  return (
    <div className="p-4 sm:p-6 rounded-3xl bg-white dark:bg-[#111110] border border-border dark:border-white/10 shadow-sm overflow-hidden">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8 pb-6 border-b border-border dark:border-white/10">
        <h4 className="text-xl font-bold text-foreground dark:text-white">
          Invoice
        </h4>
        <button className="self-start sm:self-auto text-sm font-bold text-muted-foreground hover:text-foreground dark:hover:text-white transition-colors">
          View all Invoices
        </button>
      </div>

      <div className="overflow-x-auto scrollbar-thin pb-4">
        <div className="space-y-4 min-w-[700px]">
          {invoices.map((invoice) => (
            <InvoiceListRow 
              key={invoice.id} 
              invoice={invoice} 
              onView={onViewInvoice}
              onDownload={onDownloadInvoice}
            />
          ))}
        </div>
        {invoices.length === 0 && (
          <div className="text-center py-8 border-2 border-dashed border-border dark:border-white/10 rounded-2xl bg-muted/5">
            <p className="text-muted-foreground font-medium small">No invoices found.</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default InvoiceComponent;
