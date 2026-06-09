"use client";

import React, { useState, useCallback, useMemo } from "react";
import type { Lead } from "@/lib/lead/types";
import { TableComponent, TableHeader } from "@/components/shared/CommonPageComponent/TableComponent";
import { ReuseableAddCommentModal } from "@/components/shared/CommonPageComponent/ReuseableAddCommentModal";
import { EditLeadModal } from "./EditLeadModal/EditLeadModal";
import { LeadsTableRow } from "./LeadsTableRow";
import ArrowUpDown from "@/public/assets/saleque-icons/ArrowUpDown";

interface LeadsTableProps {
  leads: Lead[];
  onRefresh?: () => void;
}

export const LeadsTable = ({ leads, onRefresh }: LeadsTableProps) => {
  const [selectedLead, setSelectedLead] = useState<Lead | null>(null);
  const [isCommentModalOpen, setIsCommentModalOpen] = useState(false);
  const [editingLead, setEditingLead] = useState<Lead | null>(null);

  const handleAddComment = useCallback((formData: FormData) => {
    console.log("Add comment:", formData);
    setIsCommentModalOpen(false);
  }, []);

  const openCommentModal = useCallback((lead: Lead) => {
    setSelectedLead(lead);
    setIsCommentModalOpen(true);
  }, []);

  const headers: TableHeader[] = useMemo(() => [
    { label: "Leads Name", icon: <ArrowUpDown width={14} height={14} color="currentColor" /> },
    { label: "Compney" },
    { label: "Contact Info" },
    { label: "Status", align: "center" },
    { label: "Source", align: "center" },
    { label: "Deal Potential", align: "center" },
    { label: "Last Updates", align: "center" },
    { label: "Action", align: "center" },
  ], []);

  return (
    <>
      <TableComponent
        headers={headers}
        items={leads}
        RowComponent={LeadsTableRow}
        rowProps={{
          onAddComment: openCommentModal,
          onEdit: setEditingLead,
          onDeleted: onRefresh,
        }}
      />

      <ReuseableAddCommentModal
        isOpen={isCommentModalOpen}
        onClose={() => setIsCommentModalOpen(false)}
        onSubmit={handleAddComment}
        avatar={selectedLead?.image || "/assets/avatar.jpeg"}
      />

      <EditLeadModal
        lead={editingLead}
        onClose={() => setEditingLead(null)}
        onSuccess={() => { setEditingLead(null); onRefresh?.(); }}
      />
    </>
  );
};
