"use client";

import React, { useState, useCallback, useMemo } from "react";
import { Account } from "./AccountsDemoData";
import { TableComponent, TableHeader } from "@/components/shared/CommonPageComponent/TableComponent";
import { ReuseableAddCommentModal } from "@/components/shared/CommonPageComponent/ReuseableAddCommentModal";
import { AccountsTableRow } from "./AccountsTableRow";
import ArrowUpDown from "@/public/assets/saleque-icons/ArrowUpDown";

interface AccountsTableProps {
  accounts: Account[];
}

export const AccountsTable = ({ accounts }: AccountsTableProps) => {
  const [selectedAccount, setSelectedAccount] = useState<Account | null>(null);
  const [isCommentModalOpen, setIsCommentModalOpen] = useState(false);

  const handleAddComment = useCallback((formData: FormData) => {
    console.log("Add comment:", formData);
    setIsCommentModalOpen(false);
  }, []);

  const openCommentModal = useCallback((account: Account) => {
    setSelectedAccount(account);
    setIsCommentModalOpen(true);
  }, []);

  const headers: TableHeader[] = useMemo(() => [
    { label: "Account Name", icon: <ArrowUpDown width={14} height={14} color="currentColor" /> },
    { label: "Industry" },
    { label: "Status", align: "center" },
    { label: "Pipeline Value", align: "center" },
    { label: "Open Deals", align: "center" },
    { label: "Contacts", align: "center" },
    { label: "Size", align: "center" },
    { label: "Last Updates", align: "center" },
    { label: "Action", align: "center" },
  ], []);

  return (
    <>
      <TableComponent
        headers={headers}
        items={accounts}
        RowComponent={AccountsTableRow}
        rowProps={{ onAddComment: openCommentModal }}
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
