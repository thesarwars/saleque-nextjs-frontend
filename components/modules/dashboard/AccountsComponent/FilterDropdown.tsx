"use client";

import React from "react";
import Globe from "@/public/assets/saleque-icons/Globe";
import Factory from "@/public/assets/saleque-icons/Factory";
import TwoUser from "@/public/assets/saleque-icons/TwoUser";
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
import TagIcon from "@/public/assets/saleque-icons/Tag";
import { listTags } from "@/lib/tag/api";

interface FilterDropdownProps {
  onFilterChange: (type: "status" | "industry" | "segment" | "region" | "tag", value: string) => void;
  activeFilters: {
    status: string;
    industry: string;
    segment: string;
    region: string;
    tag: string;
  };
}

const statusOptions = ["Champion", "Strategic", "Growth", "Seed"];
const industryOptions = ["Marketing", "Software", "Consulting", "Artificial Intelligence", "Finance", "Healthcare"];
const segmentOptions = ["SMB", "Enterprise", "Mid-Market", "Startup"];
const regionOptions = ["North America", "Europe", "Asia Pacific", "Latin America", "Middle East"];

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
        <DropdownMenuSubTrigger className="flex items-center gap-3 px-3 py-2 cursor-pointer focus:bg-muted dark:focus:bg-white/5 transition-colors">
          <DashCircle width={18} height={18} className="text-muted-foreground" />
          <span className="font-medium">Status</span>
        </DropdownMenuSubTrigger>
        <DropdownMenuSubContent className="min-w-[150px] bg-white dark:bg-[#121212] border-border/50 dark:border-white/10 shadow-xl overflow-hidden rounded-xl">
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

      {/* Industry Sub-menu */}
      <DropdownMenuSub>
        <DropdownMenuSubTrigger className="flex items-center gap-3 px-3 py-2 cursor-pointer focus:bg-muted dark:focus:bg-white/5 transition-colors">
          <Factory width={18} height={18} className="text-muted-foreground" />
          <span className="font-medium">Industry</span>
        </DropdownMenuSubTrigger>
        <DropdownMenuSubContent className="min-w-[180px] bg-white dark:bg-[#121212] border-border/50 dark:border-white/10 shadow-xl overflow-hidden rounded-xl">
          {industryOptions.map((option) => (
            <DropdownMenuItem
              key={option}
              onClick={() => onFilterChange("industry", option)}
              className={cn(
                "flex items-center justify-between px-3 py-2 cursor-pointer transition-colors",
                activeFilters.industry === option && "bg-muted dark:bg-white/10 font-bold"
              )}
            >
              <span className="text-sm">{option}</span>
              {activeFilters.industry === option && <Check className="w-4 h-4 text-primary" />}
            </DropdownMenuItem>
          ))}
          {activeFilters.industry && (
             <>
               <DropdownMenuSeparator className="bg-border/50 dark:bg-white/5" />
               <DropdownMenuItem 
                 onClick={() => onFilterChange("industry", "")}
                 className="px-3 py-2 text-xs text-muted-foreground hover:text-foreground cursor-pointer"
               >
                 Clear Industry
               </DropdownMenuItem>
             </>
          )}
        </DropdownMenuSubContent>
      </DropdownMenuSub>

      {/* Segment Sub-menu */}
      <DropdownMenuSub>
        <DropdownMenuSubTrigger className="flex items-center gap-3 px-3 py-2 cursor-pointer focus:bg-muted dark:focus:bg-white/5 transition-colors">
          <TwoUser width={18} height={18} className="text-muted-foreground" />
          <span className="font-medium">Segment</span>
        </DropdownMenuSubTrigger>
        <DropdownMenuSubContent className="min-w-[160px] bg-white dark:bg-[#121212] border-border/50 dark:border-white/10 shadow-xl overflow-hidden rounded-xl">
          {segmentOptions.map((option) => (
            <DropdownMenuItem
              key={option}
              onClick={() => onFilterChange("segment", option)}
              className={cn(
                "flex items-center justify-between px-3 py-2 cursor-pointer transition-colors",
                activeFilters.segment === option && "bg-muted dark:bg-white/10 font-bold"
              )}
            >
              <span className="text-sm">{option}</span>
              {activeFilters.segment === option && <Check className="w-4 h-4 text-primary" />}
            </DropdownMenuItem>
          ))}
          {activeFilters.segment && (
             <>
               <DropdownMenuSeparator className="bg-border/50 dark:bg-white/5" />
               <DropdownMenuItem 
                 onClick={() => onFilterChange("segment", "")}
                 className="px-3 py-2 text-xs text-muted-foreground hover:text-foreground cursor-pointer"
               >
                 Clear Segment
               </DropdownMenuItem>
             </>
          )}
        </DropdownMenuSubContent>
      </DropdownMenuSub>

      {/* Region Sub-menu */}
      <DropdownMenuSub>
        <DropdownMenuSubTrigger className="flex items-center gap-3 px-3 py-2 cursor-pointer focus:bg-muted dark:focus:bg-white/5 transition-colors">
          <Globe width={18} height={18} className="text-muted-foreground" />
          <span className="font-medium">Region</span>
        </DropdownMenuSubTrigger>
        <DropdownMenuSubContent className="min-w-[170px] bg-white dark:bg-[#121212] border-border/50 dark:border-white/10 shadow-xl overflow-hidden rounded-xl">
          {regionOptions.map((option) => (
            <DropdownMenuItem
              key={option}
              onClick={() => onFilterChange("region", option)}
              className={cn(
                "flex items-center justify-between px-3 py-2 cursor-pointer transition-colors",
                activeFilters.region === option && "bg-muted dark:bg-white/10 font-bold"
              )}
            >
              <span className="text-sm">{option}</span>
              {activeFilters.region === option && <Check className="w-4 h-4 text-primary" />}
            </DropdownMenuItem>
          ))}
          {activeFilters.region && (
             <>
               <DropdownMenuSeparator className="bg-border/50 dark:bg-white/5" />
               <DropdownMenuItem
                 onClick={() => onFilterChange("region", "")}
                 className="px-3 py-2 text-xs text-muted-foreground hover:text-foreground cursor-pointer"
               >
                 Clear Region
               </DropdownMenuItem>
             </>
          )}
        </DropdownMenuSubContent>
      </DropdownMenuSub>

      {/* Tag Sub-menu */}
      <DropdownMenuSub>
        <DropdownMenuSubTrigger className="flex items-center gap-3 px-3 py-2 cursor-pointer focus:bg-muted dark:focus:bg-white/5 transition-colors">
          <TagIcon width={18} height={18} className="text-muted-foreground" />
          <span className="font-medium">Tag</span>
        </DropdownMenuSubTrigger>
        <DropdownMenuSubContent className="min-w-[160px] max-h-64 overflow-y-auto bg-white dark:bg-[#121212] border-border/50 dark:border-white/10 shadow-xl rounded-xl">
          {tagOptions.length === 0 && (
            <DropdownMenuItem disabled className="px-3 py-2 text-xs text-muted-foreground">
              No tags yet
            </DropdownMenuItem>
          )}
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
