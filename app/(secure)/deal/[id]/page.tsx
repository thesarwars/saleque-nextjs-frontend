"use client";

import React from "react";
import { useParams } from "next/navigation";
import { dealsData } from "@/components/modules/dashboard/DealsComponent/DealsDemoData";
import DealDetailsComponent from "@/components/modules/dashboard/DealsComponent/DealDetails/DealDetailsComponent";
import Link from "next/link";
import CaretLeft from "@/public/assets/saleque-icons/CaretLeft";

const DealDetailsPage = () => {
    const params = useParams();
    const id = params.id as string;
    
    const deal = dealsData.find((d) => d.id === id);

    if (!deal) {
        return (
            <div className="flex flex-col items-center justify-center min-h-[60vh] gap-4 p-8 bg-[#000000] text-white">
                <h2 className="text-2xl font-bold text-white">Deal not found</h2>
                <p className="text-muted-foreground italic">The deal with ID &quot;{id}&quot; does not exist in our database.</p>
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
        <DealDetailsComponent deal={deal} />
    );
};

export default DealDetailsPage;