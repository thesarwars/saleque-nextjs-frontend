"use client";

import React from "react";
import Image from "next/image";
import { Account } from "./AccountsDemoData";
import { GridCard } from "@/components/shared/CommonPageComponent/GridCard";
import DotsThreeVertical from "@/public/assets/saleque-icons/DotsThreeVertical";
import Dollar from "@/public/assets/saleque-icons/Dollar";
import OpenDeal from "@/public/assets/saleque-icons/OpenDeal";
import TwoUser from "@/public/assets/saleque-icons/TwoUser";
import Link from "next/link";

interface AccountsGridCardProps {
  item: Account;
}

const getStatusColor = (status: Account["status"]) => {
  switch (status) {
    case "Champion": return "text-blue-600 bg-blue-500/10";
    case "Strategic": return "text-emerald-600 bg-emerald-500/10";
    case "Growth": return "text-orange-500 bg-orange-400/10";
    case "Seed": return "text-amber-600 bg-amber-500/10";
    default: return "text-muted-foreground bg-muted/10";
  }
};

const AccountsGridCardInner = ({ item }: AccountsGridCardProps) => {
  return (
    <GridCard>
      {/* Profile & Menu */}
      <div className="flex items-start justify-between gap-4">
        <Link href={`/account/${item.id}`} className="flex items-center gap-3 min-w-0">
          <div className="relative w-12 h-12 rounded-full overflow-hidden border border-gray-200 dark:border-white/10 shrink-0">
            <Image
              src={item.image || "/assets/marketing.jpg"}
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
              {item.industry}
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
          {item.segment}
        </span>
        <span className="text-[10px] font-bold px-2 py-1 rounded-md bg-gray-200/50 dark:bg-white/5 text-gray-500 dark:text-[#9e9e9b] uppercase tracking-wider">
          {item.industry}
        </span>
      </div>

      {/* Details / Metrics */}
      <div className="flex-1 space-y-3">
        <div className="flex items-center gap-3 text-gray-500 dark:text-[#9e9e9b]">
          <Dollar className="w-5 h-5 " />
          <span className="text-sm font-bold text-gray-900 dark:text-white">
            ${(item.pipelineValue / 1000).toFixed(0)}k Pipeline
          </span>
        </div>
        <div className="flex items-center gap-3 text-gray-500 dark:text-[#9e9e9b]">
          <OpenDeal className="w-5 h-5 " />
          <span className="text-[14px] font-medium">{item.openDeals} open Deals</span>
        </div>
        <div className="flex items-center gap-3 text-gray-500 dark:text-[#9e9e9b]">
          <TwoUser className="w-5 h-5 " />
          <span className="text-[14px] font-medium">{item.contacts} Contacts</span>
        </div>
        
        <div className="text-[14px] text-gray-400 dark:text-[#9e9e9b] font-medium pt-2">
          Last Update: : {item.lastUpdates}
        </div>
      </div>
    </GridCard>
  );
};

export const AccountsGridCard = React.memo(AccountsGridCardInner);
export default AccountsGridCard;
