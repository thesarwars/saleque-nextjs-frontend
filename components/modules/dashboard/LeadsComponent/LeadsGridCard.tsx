"use client";

import React from "react";
import Image from "next/image";
import { Lead } from "./LeadsDemoData";
import { GridCard } from "@/components/shared/CommonPageComponent/GridCard";
import Factory from "@/public/assets/saleque-icons/Factory";
import Deals from "@/public/assets/saleque-icons/Deals";
import AiIcon from "@/public/assets/saleque-icons/AiIcon";
import DotsThreeVertical from "@/public/assets/saleque-icons/DotsThreeVertical";
import Link from "next/link";

interface LeadsGridCardProps {
  item: Lead;
}

const getStatusColor = (status: Lead["status"]) => {
  switch (status) {
    case "Hot": return "text-[#FF5E15] bg-[#FF5E15]/10";
    case "Qualified": return "text-emerald-600 bg-emerald-500/10";
    case "Warm": return "text-orange-500 bg-orange-400/10";
    case "Natural": return "text-amber-600 bg-amber-600/10";
    case "Cold": return "text-blue-600 bg-blue-500/10";
    default: return "text-muted-foreground bg-muted/10";
  }
};

const LeadsGridCardInner = ({ item }: LeadsGridCardProps) => {
  return (
    <GridCard>
      {/* Profile & Menu */}
      <div className="flex items-start justify-between gap-4">
        <Link href={`/lead/${item.id}`} className="flex items-center gap-3 min-w-0">
          <div className="relative w-12 h-12 rounded-full overflow-hidden border border-gray-200 dark:border-white/10 shrink-0">
            <Image
              src={item.image || "/assets/avatar.jpeg"}
              alt={item.name}
              fill
              className="object-cover"
            />
          </div>
          <div className="min-w-0">
            <h3 className="font-bold text-base text-gray-900 dark:text-white line-clamp-1">
              {item.name}
            </h3>
            <p className="text-[14px] text-gray-500 dark:text-[#9e9e9b] line-clamp-1 font-medium">
              {item.title}
            </p>
          </div>
        </Link>
        <button className="text-gray-400 hover:text-gray-600 dark:hover:text-white transition-colors p-1 shrink-0">
          <DotsThreeVertical width={20} height={20} />
        </button>
      </div>

      <div className="border-b border-gray-200/60 dark:border-white/5 -mx-5" />

      {/* Tags & Status */}
      <div className="flex flex-wrap gap-2">
        <span
          className={`text-[10px] font-bold px-2 py-1 rounded-md uppercase tracking-wider ${getStatusColor(
            item.status
          )}`}
        >
          {item.status}
        </span>
        <span className="text-[10px] font-bold px-2 py-1 rounded-md bg-gray-200/50 dark:bg-white/5 text-gray-500 dark:text-[#9e9e9b] uppercase tracking-wider">
          Enterprise
        </span>
        <span className="text-[10px] font-bold px-2 py-1 rounded-md bg-gray-200/50 dark:bg-white/5 text-gray-500 dark:text-[#9e9e9b] uppercase tracking-wider">
          Technical
        </span>
      </div>

      {/* Details / Metrics */}
      <div className="flex-1 space-y-3">
        <div className="flex items-center gap-3 text-gray-500 dark:text-[#9e9e9b]">
          <Factory className="w-5 h-5 opacity-70" />
          <span className="text-[14px] font-medium">{item.company}</span>
        </div>
        <div className="flex items-center gap-3 text-gray-500 dark:text-[#9e9e9b]">
          <Deals className="w-5 h-5 opacity-70" />
          <span className="text-sm font-bold text-gray-900 dark:text-white">
            ${item.dealPotential.toLocaleString()}
          </span>
        </div>
        <div className="text-[14px] text-gray-400 dark:text-[#9e9e9b] font-medium">
          Last Update: {item.lastUpdate}
        </div>
      </div>

      {/* Footer / Actions */}
      {item.nextAction && (
        <div className="mt-auto">
          <button
            className="w-full rounded-lg border border-transparent relative transition-transform active:scale-[0.98] overflow-hidden [--btn-bg:#f9fafb] dark:[--btn-bg:#10100f]"
            style={
              {
                background: `
                linear-gradient(var(--btn-bg), var(--btn-bg)) padding-box, 
                linear-gradient(90deg, #FF5E15 0%, #F42AA4 50%, #576BFF 100%) border-box
              `,
                borderWidth: "1.1px",
              } as React.CSSProperties
            }
          >
            <div
              className="absolute inset-0 opacity-[0.04] dark:opacity-[0.08] pointer-events-none"
              style={{
                background: "linear-gradient(90deg, #FF5E15 0%, #F42AA4 50%, #576BFF 100%)",
              }}
            />
            <div className="relative py-2.5 px-4 flex items-center gap-2.5">
              <AiIcon className="w-5 h-5 shrink-0 text-[#F42AA4]" />
              <p className="text-[12px] font-semibold text-gray-900 dark:text-white line-clamp-1 text-left">
                Next Action :{" "}
                <span className="font-medium text-gray-600 dark:text-gray-300 ml-1">
                  {item.nextAction}
                </span>
              </p>
            </div>
          </button>
        </div>
      )}
    </GridCard>
  );
};

export const LeadsGridCard = React.memo(LeadsGridCardInner);
