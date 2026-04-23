"use client";

import React from "react";

import { PageHeaderComponent } from "@/components/shared/CommonPageComponent/PageHeaderComponent";

import LeadChart from "@/public/assets/saleque-icons/LeadChart";
import DotsThreeVertical from "@/public/assets/saleque-icons/DotsThreeVertical";

import { AddLeadModal } from "@/components/modules/dashboard/LeadsComponent/AddLeadModal/AddLeadModal";

export default function LeadsLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="h-full flex flex-col overflow-hidden bg-white dark:bg-[#040404] transition-colors duration-300">
      <div className="p-4 lg:p-6 pb-0 shrink-0">
        <PageHeaderComponent
          title="Leads"
          icon={<LeadChart className="w-6 h-6 text-foreground dark:text-white" />}
          actions={
            <>
              <AddLeadModal />
              <button className="p-2.5 bg-[#f9fafb] dark:bg-[#10100f] border border-border/50 dark:border-white/5 rounded-lg text-muted-foreground hover:text-foreground transition-all">
                <DotsThreeVertical width={20} height={20} color="currentColor" />
              </button>
            </>
          }
        />
      </div>

      <div className="flex-1 overflow-hidden">
        {children}
      </div>
    </div>
  );
}
