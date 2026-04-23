"use client";

import React, { useState } from "react";
import CaretDown from "@/public/assets/saleque-icons/Dropdown";
import UserSVGComponent from "@/public/assets/saleque-icons/User";
import Image from "next/image";
import { cn } from "@/lib/utils";

interface DealOverviewCardProps {
  data: {
    owner: { name: string; image?: string };
    source: string;
    createdDate: string;
    lastActivity: string;
    closeDate: { date: string; status?: string; isOverdue?: boolean };
    pipeline: string;
  };
  icons: {
    source: React.ReactNode;
    createdDate: React.ReactNode;
    lastActivity: React.ReactNode;
    closeDate: React.ReactNode;
    pipeline: React.ReactNode;
  };
}

const DealOverviewCard = ({ data, icons }: DealOverviewCardProps) => {
  const [isOpen, setIsOpen] = useState(true);

  const fields = [
    {
      label: "Owner",
      value: data.owner.name,
      icon: data.owner.image ? (
        <div className="relative w-5.5 h-5.5 rounded-full overflow-hidden border border-border/50 dark:border-white/10 shrink-0">
          <Image 
            src={data.owner.image} 
            alt={data.owner.name} 
            fill 
            className="object-cover" 
          />
        </div>
      ) : (
        <UserSVGComponent width={22} height={22} color="currentColor" />
      )
    },
    { label: "Source", value: data.source, icon: icons.source },
    { label: "Created Date", value: data.createdDate, icon: icons.createdDate },
    { label: "Last Activity", value: data.lastActivity, icon: icons.lastActivity },
    { 
      label: "Close Date", 
      value: `${data.closeDate.date}${data.closeDate.status ? ` (${data.closeDate.status})` : ""}`, 
      icon: icons.closeDate,
      valueClassName: data.closeDate.isOverdue ? "text-red-500 font-bold opacity-100" : ""
    },
    { label: "Deal Pipeline", value: data.pipeline, icon: icons.pipeline },
  ];

  return (
    <div className="flex flex-col w-full">
      <div 
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center gap-2 group cursor-pointer w-fit mb-6 select-none"
      >
        <h3 className="text-base font-bold text-foreground dark:text-white tracking-tight group-hover:text-blue-500 transition-colors">
          Deal Overview
        </h3>
        <CaretDown 
          width={18} height={18} color="currentColor" 
          className={cn(
            "opacity-40 group-hover:opacity-100 transition-all duration-300",
            !isOpen && "-rotate-90"
          )}
        />
      </div>

      <div className={cn(
        "grid transition-all duration-300 ease-in-out",
        isOpen ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"
      )}>
        <div className="overflow-hidden">
          <div className="bg-white dark:bg-[#111111] border border-border/50 dark:border-white/5 rounded-2xl shadow-sm grid grid-cols-2 overflow-hidden">
            {fields.map((field, index) => {
              // Border logic for 2-column grid
              const isLastRow = index >= fields.length - 2;
              
              return (
                <div 
                  key={field.label}
                  className={cn(
                    "flex items-center gap-4 px-6 py-6 group/field transition-all",
                    !isLastRow && "border-b border-border/50 dark:border-white/5"
                  )}
                >
                  <div className="w-5.5 h-5.5 flex items-center justify-center shrink-0 text-foreground dark:text-white group-hover/field:text-blue-500 transition-colors">
                    {field.icon}
                  </div>
                  <div className="flex flex-col gap-0.5 min-w-0">
                    <span className="text-[12px] font-bold text-foreground dark:text-white tracking-tight leading-none truncate">
                      {field.label}
                    </span>
                    <span className={cn(
                      "text-[11px] font-medium text-muted-foreground group-hover/field:text-foreground dark:group-hover:text-white transition-colors truncate",
                      field.valueClassName
                    )}>
                      {field.value}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};

export default React.memo(DealOverviewCard);
