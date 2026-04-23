"use client";

import React, { useState, useCallback, useMemo } from "react";
import { Lead } from "./LeadsDemoData";
import { TableComponent, TableHeader } from "@/components/shared/CommonPageComponent/TableComponent";
import { ReuseableAddCommentModal } from "@/components/shared/CommonPageComponent/ReuseableAddCommentModal";
import { LeadsTableRow } from "./LeadsTableRow";
import ArrowUpDown from "@/public/assets/saleque-icons/ArrowUpDown";

interface LeadsTableProps {
  leads: Lead[];
}

export const LeadsTable = ({ leads }: LeadsTableProps) => {
  const [selectedLead, setSelectedLead] = useState<Lead | null>(null);
  const [isCommentModalOpen, setIsCommentModalOpen] = useState(false);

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
        rowProps={{ onAddComment: openCommentModal }}
      />

      <ReuseableAddCommentModal
        isOpen={isCommentModalOpen}
        onClose={() => setIsCommentModalOpen(false)}
        onSubmit={handleAddComment}
        avatar={selectedLead?.image || "/assets/avatar.jpeg"}
      />
    </>
  );
};
