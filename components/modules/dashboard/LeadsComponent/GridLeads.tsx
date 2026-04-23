"use client";

import React from "react";
import { Lead } from "./LeadsDemoData";
import { GridComponent } from "@/components/shared/CommonPageComponent/GridComponent";
import { LeadsGridCard } from "./LeadsGridCard";

interface GridLeadsProps {
  leads: Lead[];
}

export const GridLeads = ({ leads }: GridLeadsProps) => {
  return (
    <GridComponent
      items={leads}
      CardComponent={LeadsGridCard}
      emptyState={
        <div className="flex flex-col items-center justify-center py-20 text-muted-foreground bg-muted/5 dark:bg-white/2 rounded-xl border border-dashed border-border/50">
          <p className="text-sm font-medium">No leads found matching your search.</p>
        </div>
      }
    />
  );
};
