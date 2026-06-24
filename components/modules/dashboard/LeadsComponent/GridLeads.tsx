"use client";

import React, { useState } from "react";
import type { Lead } from "@/lib/lead/types";
import { GridComponent } from "@/components/shared/CommonPageComponent/GridComponent";
import { LeadsGridCard } from "./LeadsGridCard";
import { EditLeadModal } from "./EditLeadModal/EditLeadModal";

interface GridLeadsProps {
  leads: Lead[];
  onRefresh?: () => void;
}

export const GridLeads = ({ leads, onRefresh }: GridLeadsProps) => {
  const [editingLead, setEditingLead] = useState<Lead | null>(null);

  return (
    <>
      <GridComponent
        items={leads}
        CardComponent={LeadsGridCard}
        cardProps={{
          onEdit: setEditingLead,
          onDeleted: onRefresh,
        }}
        emptyState={
          <div className="flex flex-col items-center justify-center py-20 text-muted-foreground bg-muted/5 dark:bg-white/2 rounded-xl border border-dashed border-border/50">
            <p className="text-sm font-medium">No leads found matching your search.</p>
          </div>
        }
      />

      <EditLeadModal
        lead={editingLead}
        onClose={() => setEditingLead(null)}
        onSuccess={() => { setEditingLead(null); onRefresh?.(); }}
      />
    </>
  );
};
