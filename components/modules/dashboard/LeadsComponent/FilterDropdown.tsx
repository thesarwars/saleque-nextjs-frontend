"use client";

import React from "react";
import Globe from "@/public/assets/saleque-icons/Globe";
import Tag from "@/public/assets/saleque-icons/Tag";
import DashCircle from "@/public/assets/saleque-icons/DashCircle";
import {
  DropdownMenuSub,
  DropdownMenuSubTrigger,
  DropdownMenuSubContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
} from "@/components/ui/dropdown-menu";
import { Check } from "lucide-react";
import { cn } from "@/lib/utils";
import { listTags } from "@/lib/tag/api";

interface FilterDropdownProps {
  onFilterChange: (type: "status" | "source" | "tag", value: string) => void;
  activeFilters: {
    status: string;
    source: string;
    tag: string;
  };
}

const statusOptions = ["Qualified", "Hot", "Warm", "Natural", "Cold"];
const sourceOptions = ["Webinar", "Website", "Referral", "Email Campaign", "LinkedIn"];

export const FilterDropdownItems = ({
  onFilterChange,
  activeFilters
}: FilterDropdownProps) => {
  const [tagOptions, setTagOptions] = React.useState<string[]>([]);

  React.useEffect(() => {
    listTags({ limit: 50 })
      .then((res) => setTagOptions(res.items.map((t) => t.name)))
      .catch(() => {});
  }, []);

  return (
    <>
      {/* Status Sub-menu */}
      <DropdownMenuSub>
        <DropdownMenuSubTrigger className="flex items-center gap-3 px-3 py-2 cursor-pointer">
          <DashCircle width={18} height={18} className="text-muted-foreground" />
          <span className="font-medium">Status</span>
        </DropdownMenuSubTrigger>
        <DropdownMenuSubContent className="min-w-[150px] bg-white dark:bg-[#121212] border-border/50 dark:border-white/10 shadow-xl">
          {statusOptions.map((option) => (
            <DropdownMenuItem
              key={option}
              onClick={() => onFilterChange("status", option)}
              className={cn(
                "flex items-center justify-between px-3 py-2 cursor-pointer transition-colors",
                activeFilters.status === option && "bg-muted dark:bg-white/10 font-bold"
              )}
            >
              <span className="text-sm">{option}</span>
              {activeFilters.status === option && <Check className="w-4 h-4 text-primary" />}
            </DropdownMenuItem>
          ))}
          {activeFilters.status && (
             <>
               <DropdownMenuSeparator className="bg-border/50 dark:bg-white/5" />
               <DropdownMenuItem 
                 onClick={() => onFilterChange("status", "")}
                 className="px-3 py-2 text-xs text-muted-foreground hover:text-foreground cursor-pointer"
               >
                 Clear Status
               </DropdownMenuItem>
             </>
          )}
        </DropdownMenuSubContent>
      </DropdownMenuSub>

      {/* Source Sub-menu */}
      <DropdownMenuSub>
        <DropdownMenuSubTrigger className="flex items-center gap-3 px-3 py-2 cursor-pointer">
          <Globe width={18} height={18} className="text-muted-foreground" />
          <span className="font-medium">Source</span>
        </DropdownMenuSubTrigger>
        <DropdownMenuSubContent className="min-w-[180px] bg-white dark:bg-[#121212] border-border/50 dark:border-white/10 shadow-xl">
          {sourceOptions.map((option) => (
            <DropdownMenuItem
              key={option}
              onClick={() => onFilterChange("source", option)}
              className={cn(
                "flex items-center justify-between px-3 py-2 cursor-pointer transition-colors",
                activeFilters.source === option && "bg-muted dark:bg-white/10 font-bold"
              )}
            >
              <span className="text-sm">{option}</span>
              {activeFilters.source === option && <Check className="w-4 h-4 text-primary" />}
            </DropdownMenuItem>
          ))}
          {activeFilters.source && (
             <>
               <DropdownMenuSeparator className="bg-border/50 dark:bg-white/5" />
               <DropdownMenuItem 
                 onClick={() => onFilterChange("source", "")}
                 className="px-3 py-2 text-xs text-muted-foreground hover:text-foreground cursor-pointer"
               >
                 Clear Source
               </DropdownMenuItem>
             </>
          )}
        </DropdownMenuSubContent>
      </DropdownMenuSub>

      {/* Tags Sub-menu */}
      <DropdownMenuSub>
        <DropdownMenuSubTrigger className="flex items-center gap-3 px-3 py-2 cursor-pointer">
          <Tag width={18} height={18} className="text-muted-foreground" />
          <span className="font-medium">Tags</span>
        </DropdownMenuSubTrigger>
        <DropdownMenuSubContent className="min-w-[160px] bg-white dark:bg-[#121212] border-border/50 dark:border-white/10 shadow-xl">
          {tagOptions.map((option) => (
            <DropdownMenuItem
              key={option}
              onClick={() => onFilterChange("tag", option)}
              className={cn(
                "flex items-center justify-between px-3 py-2 cursor-pointer transition-colors",
                activeFilters.tag === option && "bg-muted dark:bg-white/10 font-bold"
              )}
            >
              <span className="text-sm">{option}</span>
              {activeFilters.tag === option && <Check className="w-4 h-4 text-primary" />}
            </DropdownMenuItem>
          ))}
          {activeFilters.tag && (
             <>
               <DropdownMenuSeparator className="bg-border/50 dark:bg-white/5" />
               <DropdownMenuItem 
                 onClick={() => onFilterChange("tag", "")}
                 className="px-3 py-2 text-xs text-muted-foreground hover:text-foreground cursor-pointer"
               >
                 Clear Tag
               </DropdownMenuItem>
             </>
          )}
        </DropdownMenuSubContent>
      </DropdownMenuSub>
    </>
  );
};
