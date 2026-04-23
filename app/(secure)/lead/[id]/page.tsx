"use client";

import React from "react";
import { useParams } from "next/navigation";
import { leadsData } from "@/components/modules/dashboard/LeadsComponent/LeadsDemoData";
import LeadDetailsComponent from "@/components/modules/dashboard/LeadsComponent/LeadDetails/LeadDetailsComponent";
import Link from "next/link";
import CaretLeft from "@/public/assets/saleque-icons/CaretLeft";

const LeadDetailsPage = () => {
    const params = useParams();
    const id = params.id as string;
    
    const lead = leadsData.find((l) => l.id === id);

    if (!lead) {
        return (
            <div className="flex flex-col items-center justify-center min-h-[60vh] gap-4 p-8">
                <h2 className="text-2xl font-bold text-foreground dark:text-white">Lead not found</h2>
                <p className="text-muted-foreground italic">The lead with ID &quot;{id}&quot; does not exist in our database.</p>
                <Link 
                    href="/leads"
                    className="flex items-center gap-2 px-6 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-all font-bold mt-4"
                >
                    <CaretLeft width={14} height={14} color="currentColor" />
                    Back to Leads
                </Link>
            </div>
        );
    }

    return (
        <LeadDetailsComponent lead={lead} />
    );
};

export default LeadDetailsPage;