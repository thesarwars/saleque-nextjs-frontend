"use client";

import React, { useState, useCallback, useMemo } from "react";
import { toast } from "sonner";
import type { Lead } from "@/lib/lead/types";
import { bulkAssignOwner, bulkDelete, bulkTag, exportLeads } from "@/lib/lead/api";
import { TableComponent, TableHeader } from "@/components/shared/CommonPageComponent/TableComponent";
import { ReuseableAddCommentModal } from "@/components/shared/CommonPageComponent/ReuseableAddCommentModal";
import { BulkActionsToolbar } from "@/components/shared/CommonPageComponent/BulkActionsToolbar";
import { Checkbox } from "@/components/ui/checkbox";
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
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());

  const handleAddComment = useCallback((formData: FormData) => {
    console.log("Add comment:", formData);
    setIsCommentModalOpen(false);
  }, []);

  const openCommentModal = useCallback((lead: Lead) => {
    setSelectedLead(lead);
    setIsCommentModalOpen(true);
  }, []);

  const toggleSelect = useCallback((id: string) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }, []);

  const allSelected = leads.length > 0 && leads.every((l) => selectedIds.has(l.id));
  const toggleAll = useCallback(() => {
    setSelectedIds((prev) =>
      leads.length > 0 && leads.every((l) => prev.has(l.id))
        ? new Set()
        : new Set(leads.map((l) => l.id))
    );
  }, [leads]);

  const clearSelection = useCallback(() => setSelectedIds(new Set()), []);
  const ids = useMemo(() => Array.from(selectedIds), [selectedIds]);

  const headers: TableHeader[] = useMemo(() => [
    {
      label: "",
      icon: (
        <Checkbox
          checked={allSelected}
          onCheckedChange={toggleAll}
          aria-label="Select all leads"
        />
      ),
      className: "w-10 px-4!",
    },
    { label: "Leads Name", icon: <ArrowUpDown width={14} height={14} color="currentColor" /> },
    { label: "Compney" },
    { label: "Contact Info" },
    { label: "Status", align: "center" },
    { label: "Source", align: "center" },
    { label: "Deal Potential", align: "center" },
    { label: "Last Updates", align: "center" },
    { label: "Action", align: "center" },
  ], [allSelected, toggleAll]);

  return (
    <>
      <BulkActionsToolbar
        count={selectedIds.size}
        recordLabel="lead"
        onClear={clearSelection}
        onTag={async (tagName) => {
          const res = await bulkTag(ids, tagName);
          toast.success(`Tagged ${res.succeeded} lead${res.succeeded === 1 ? "" : "s"}`);
          clearSelection();
          onRefresh?.();
        }}
        onAssign={async (userId) => {
          const res = await bulkAssignOwner(ids, userId);
          toast.success(`Assigned ${res.succeeded} lead${res.succeeded === 1 ? "" : "s"}`);
          clearSelection();
          onRefresh?.();
        }}
        onExport={async () => {
          await exportLeads(ids);
        }}
        onDelete={async () => {
          const res = await bulkDelete(ids);
          toast.success(`Deleted ${res.succeeded} lead${res.succeeded === 1 ? "" : "s"}`);
          clearSelection();
          onRefresh?.();
        }}
      />

      <TableComponent
        headers={headers}
        items={leads}
        RowComponent={LeadsTableRow}
        rowProps={{
          onAddComment: openCommentModal,
          onEdit: setEditingLead,
          onDeleted: onRefresh,
          selectedIds,
          onToggleSelect: toggleSelect,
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
