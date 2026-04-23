"use client";

import React, { useState } from "react";
import CaretDown from "@/public/assets/saleque-icons/Dropdown";
import { cn } from "@/lib/utils";

export interface CompanyStat {
    label: string;
    value: string | number;
    icon: React.ReactNode;
}

interface CompanyInfoCardProps {
  title?: string;
  stats: CompanyStat[];
}

const CompanyInfoCard = ({ title = "Company Information", stats }: CompanyInfoCardProps) => {
  const [isOpen, setIsOpen] = useState(true);

  return (
    <div className="flex flex-col w-full">
      <div 
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center gap-2 group cursor-pointer w-fit mb-6 select-none"
      >
        <h3 className="text-base font-bold text-foreground dark:text-white tracking-tight group-hover:text-blue-500 transition-colors">
          {title}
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
            {stats.map((stat, index) => {
                const isLastRow = index >= stats.length - (stats.length % 2 === 0 ? 2 : 1);
                
                return (
                    <div 
                        key={index} 
                        className={cn(
                            "flex items-center gap-4 px-6 py-6 group/item transition-all",
                            !isLastRow && "border-b border-border/50 dark:border-white/5"
                        )}
                    >
                        <div className="w-5.5 h-5.5 flex items-center justify-center shrink-0 text-foreground dark:text-white group-hover/item:text-blue-500 transition-colors">
                            {stat.icon}
                        </div>
                        <div className="flex flex-col gap-0.5 min-w-0">
                            <span className="text-[12px] font-bold text-foreground dark:text-white tracking-tight leading-none truncate">
                                {stat.label}
                            </span>
                            <span className="text-[11px] font-medium text-muted-foreground group-hover/item:text-foreground dark:group-hover:text-white transition-colors wrap-break-word mt-1">
                                {stat.value}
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

export default CompanyInfoCard;
