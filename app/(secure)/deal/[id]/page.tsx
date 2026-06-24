"use client";

import React, { use, useState } from "react";
import Link from "next/link";
import { toast } from "sonner";
import { getDeal } from "@/lib/deal/api";
import { useAsyncData } from "@/hooks/useAsyncData";
import type { Deal } from "@/lib/deal/types";
import DealDetailsComponent from "@/components/modules/dashboard/DealsComponent/DealDetails/DealDetailsComponent";
import CaretLeft from "@/public/assets/saleque-icons/CaretLeft";

interface DealPageProps {
  params: Promise<{ id: string }>;
}

const DealDetailsPage = ({ params }: DealPageProps) => {
  const { id } = use(params);

  // Allow the detail component to push a refreshed deal upward so the header
  // stats update immediately after an inline edit without a full refetch.
  const [localDeal, setLocalDeal] = useState<Deal | null>(null);

  const { data: fetchedDeal, loading } = useAsyncData(
    () => getDeal(id),
    id,
    (err) =>
      toast.error(err instanceof Error ? err.message : "Failed to load deal")
  );

  // Prefer locally updated deal over the last fetched version
  const deal = localDeal ?? fetchedDeal;

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen text-muted-foreground text-sm">
        Loading deal…
      </div>
    );
  }

  if (!deal) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] gap-4 p-8 bg-white dark:bg-[#000000] text-foreground dark:text-white">
        <h2 className="text-2xl font-bold">Deal not found</h2>
        <p className="text-muted-foreground italic">
          The deal with ID &quot;{id}&quot; does not exist or you do not have access.
        </p>
        <Link
          href="/deals"
          className="flex items-center gap-2 px-6 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-all font-bold mt-4"
        >
          <CaretLeft width={14} height={14} color="currentColor" />
          Back to Deals
        </Link>
      </div>
    );
  }

  return (
    <DealDetailsComponent
      deal={deal}
      onDealUpdated={(updated) => setLocalDeal(updated)}
    />
  );
};

export default DealDetailsPage;
