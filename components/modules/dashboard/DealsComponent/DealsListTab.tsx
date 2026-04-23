"use client";

import React, { useState, useCallback, useMemo } from "react";
import { Deal } from "./DealsDemoData";
import { TableComponent, TableHeader } from "@/components/shared/CommonPageComponent/TableComponent";
import { ReuseableAddCommentModal } from "@/components/shared/CommonPageComponent/ReuseableAddCommentModal";
import { DealsTableRow } from "./DealsTableRow";
import ArrowUpDown from "@/public/assets/saleque-icons/ArrowUpDown";

interface DealsListTabProps {
  deals: Deal[];
}

export const DealsListTab = ({ deals }: DealsListTabProps) => {
  const [selectedDeal, setSelectedDeal] = useState<Deal | null>(null);
  const [isCommentModalOpen, setIsCommentModalOpen] = useState(false);

  const handleAddComment = useCallback((formData: FormData) => {
    console.log("Add comment:", formData);
    setIsCommentModalOpen(false);
  }, []);

  const openCommentModal = useCallback((deal: Deal) => {
    setSelectedDeal(deal);
    setIsCommentModalOpen(true);
  }, []);

  const headers: TableHeader[] = useMemo(() => [
    { label: "Deal Name", icon: <ArrowUpDown width={14} height={14} color="currentColor" /> },
    { label: "Compney" },
    { label: "Amount" },
    { label: "Stage", align: "center" },
    { label: "Priority", align: "center" },
    { label: "Last Updates", align: "center" },
    { label: "Created at", align: "center" },
    { label: "Action", align: "center" },
  ], []);

  return (
    <>
      <TableComponent
        headers={headers}
        items={deals}
        RowComponent={DealsTableRow}
        rowProps={{ onAddComment: openCommentModal }}
      />

      <ReuseableAddCommentModal
        isOpen={isCommentModalOpen}
        onClose={() => setIsCommentModalOpen(false)}
        onSubmit={handleAddComment}
        avatar={selectedDeal?.image || "/assets/avatar.jpeg"}
      />
    </>
  );
};
