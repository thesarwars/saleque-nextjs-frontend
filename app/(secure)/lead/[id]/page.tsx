"use client";

import React, { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import CaretLeft from "@/public/assets/saleque-icons/CaretLeft";
import LeadDetailsComponent from "@/components/modules/dashboard/LeadsComponent/LeadDetails/LeadDetailsComponent";
import { getLead } from "@/lib/lead/api";
import type { Lead } from "@/lib/lead/types";

const LeadDetailsPage = () => {
  const params = useParams();
  const id = params.id as string;

  const [lead, setLead] = useState<Lead | null>(null);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);

  useEffect(() => {
    getLead(id)
      .then(setLead)
      .catch(() => setNotFound(true))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh] text-muted-foreground text-sm">
        Loading...
      </div>
    );
  }

  if (notFound || !lead) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] gap-4 p-8">
        <h2 className="text-2xl font-bold text-foreground dark:text-white">Lead not found</h2>
        <p className="text-muted-foreground italic">The lead with ID &quot;{id}&quot; does not exist.</p>
        <Link
          href="/leads/list"
          className="flex items-center gap-2 px-6 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-all font-bold mt-4"
        >
          <CaretLeft width={14} height={14} color="currentColor" />
          Back to Leads
        </Link>
      </div>
    );
  }

  return <LeadDetailsComponent lead={lead} onLeadUpdated={setLead} />;
};

export default LeadDetailsPage;
