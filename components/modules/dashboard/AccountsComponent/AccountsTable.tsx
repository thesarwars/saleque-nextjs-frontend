"use client";

import React, { useState, useCallback, useMemo } from "react";
import { toast } from "sonner";
import type { Account } from "@/lib/account/types";
import {
  bulkAssignAccountOwner,
  bulkDeleteAccounts,
  bulkTagAccounts,
  exportAccounts,
} from "@/lib/account/api";
import { TableComponent, TableHeader } from "@/components/shared/CommonPageComponent/TableComponent";
import { ReuseableAddCommentModal } from "@/components/shared/CommonPageComponent/ReuseableAddCommentModal";
import { BulkActionsToolbar } from "@/components/shared/CommonPageComponent/BulkActionsToolbar";
import { Checkbox } from "@/components/ui/checkbox";
import { AccountsTableRow } from "./AccountsTableRow";
import ArrowUpDown from "@/public/assets/saleque-icons/ArrowUpDown";

interface AccountsTableProps {
  accounts: Account[];
  onRefresh?: () => void;
}

export const AccountsTable = ({ accounts, onRefresh }: AccountsTableProps) => {
  const [selectedAccount, setSelectedAccount] = useState<Account | null>(null);
  const [isCommentModalOpen, setIsCommentModalOpen] = useState(false);
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());

  const handleAddComment = useCallback((formData: FormData) => {
    console.log("Add comment:", formData);
    setIsCommentModalOpen(false);
  }, []);

  const openCommentModal = useCallback((account: Account) => {
    setSelectedAccount(account);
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

  const allSelected = accounts.length > 0 && accounts.every((a) => selectedIds.has(a.id));
  const toggleAll = useCallback(() => {
    setSelectedIds((prev) =>
      accounts.length > 0 && accounts.every((a) => prev.has(a.id))
        ? new Set()
        : new Set(accounts.map((a) => a.id))
    );
  }, [accounts]);

  const clearSelection = useCallback(() => setSelectedIds(new Set()), []);
  const ids = useMemo(() => Array.from(selectedIds), [selectedIds]);

  const headers: TableHeader[] = useMemo(() => [
    {
      label: "",
      icon: (
        <Checkbox
          checked={allSelected}
          onCheckedChange={toggleAll}
          aria-label="Select all accounts"
        />
      ),
      className: "w-10 px-4!",
    },
    { label: "Account Name", icon: <ArrowUpDown width={14} height={14} color="currentColor" /> },
    { label: "Industry" },
    { label: "Status", align: "center" },
    { label: "Pipeline Value", align: "center" },
    { label: "Open Deals", align: "center" },
    { label: "Contacts", align: "center" },
    { label: "Size", align: "center" },
    { label: "Last Updates", align: "center" },
    { label: "Action", align: "center" },
  ], [allSelected, toggleAll]);

  return (
    <>
      <BulkActionsToolbar
        count={selectedIds.size}
        recordLabel="account"
        onClear={clearSelection}
        onTag={async (tagName) => {
          const res = await bulkTagAccounts(ids, tagName);
          toast.success(`Tagged ${res.succeeded} account${res.succeeded === 1 ? "" : "s"}`);
          clearSelection();
          onRefresh?.();
        }}
        onAssign={async (userId) => {
          const res = await bulkAssignAccountOwner(ids, userId);
          toast.success(`Assigned ${res.succeeded} account${res.succeeded === 1 ? "" : "s"}`);
          clearSelection();
          onRefresh?.();
        }}
        onExport={async () => {
          await exportAccounts(ids);
        }}
        onDelete={async () => {
          const res = await bulkDeleteAccounts(ids);
          toast.success(`Deleted ${res.succeeded} account${res.succeeded === 1 ? "" : "s"}`);
          clearSelection();
          onRefresh?.();
        }}
      />

      <TableComponent
        headers={headers}
        items={accounts}
        RowComponent={AccountsTableRow}
        rowProps={{
          onAddComment: openCommentModal,
          selectedIds,
          onToggleSelect: toggleSelect,
        }}
      />

      <ReuseableAddCommentModal
        isOpen={isCommentModalOpen}
        onClose={() => setIsCommentModalOpen(false)}
        onSubmit={handleAddComment}
        avatar={selectedAccount?.image || "/assets/marketing.jpg"}
      />
    </>
  );
};
