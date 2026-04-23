"use client";

import React from "react";
import StageDiamond from "@/public/assets/saleque-icons/StageDiamond";
import PriorityFlag from "@/public/assets/saleque-icons/PriorityFlag";
import Tag from "@/public/assets/saleque-icons/Tag";
import Globe from "@/public/assets/saleque-icons/Globe";
import {
  DropdownMenuSub,
  DropdownMenuSubTrigger,
  DropdownMenuSubContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
} from "@/components/ui/dropdown-menu";
import { Check } from "lucide-react";
import { cn } from "@/lib/utils";

interface DealsFilterDropdownProps {
  onFilterChange: (type: "stage" | "priority" | "source" | "tag", value: string) => void;
  activeFilters: {
    stage: string;
    priority: string;
    source: string;
    tag: string;
  };
}

const stageOptions = ["Discovery", "Qualification", "Proposal", "Negotiation", "Closed Won", "Closed Lost"];
const priorityOptions = ["High", "Medium", "Low"];
const sourceOptions = ["Webinar", "Website", "Referral", "Cold Call", "LinkedIn"];
const tagOptions = ["Enterprise", "SMB", "New Logo", "Expansion", "Urgent"];

export const DealsFilterDropdownItems = ({ 
  onFilterChange, 
  activeFilters 
}: DealsFilterDropdownProps) => {
  return (
    <>
      {/* Stage Sub-menu */}
      <DropdownMenuSub>
        <DropdownMenuSubTrigger className="flex items-center gap-3 px-3 py-2 cursor-pointer">
          <StageDiamond width={18} height={18} className="text-muted-foreground" />
          <span className="font-medium">Stage</span>
        </DropdownMenuSubTrigger>
        <DropdownMenuSubContent className="min-w-[170px] bg-white dark:bg-[#121212] border-border/50 dark:border-white/10 shadow-xl">
          {stageOptions.map((option) => (
            <DropdownMenuItem
              key={option}
              onClick={() => onFilterChange("stage", option)}
              className={cn(
                "flex items-center justify-between px-3 py-2 cursor-pointer transition-colors",
                activeFilters.stage === option && "bg-muted dark:bg-white/10 font-bold"
              )}
            >
              <span className="text-sm">{option}</span>
              {activeFilters.stage === option && <Check className="w-4 h-4 text-primary" />}
            </DropdownMenuItem>
          ))}
          {activeFilters.stage && (
             <>
               <DropdownMenuSeparator className="bg-border/50 dark:bg-white/5" />
               <DropdownMenuItem 
                 onClick={() => onFilterChange("stage", "")}
                 className="px-3 py-2 text-xs text-muted-foreground hover:text-foreground cursor-pointer"
               >
                 Clear Stage
               </DropdownMenuItem>
             </>
          )}
        </DropdownMenuSubContent>
      </DropdownMenuSub>

      {/* Priority Sub-menu */}
      <DropdownMenuSub>
        <DropdownMenuSubTrigger className="flex items-center gap-3 px-3 py-2 cursor-pointer">
          <PriorityFlag width={18} height={18} className="text-muted-foreground" />
          <span className="font-medium">Priority</span>
        </DropdownMenuSubTrigger>
        <DropdownMenuSubContent className="min-w-[150px] bg-white dark:bg-[#121212] border-border/50 dark:border-white/10 shadow-xl">
          {priorityOptions.map((option) => (
            <DropdownMenuItem
              key={option}
              onClick={() => onFilterChange("priority", option)}
              className={cn(
                "flex items-center justify-between px-3 py-2 cursor-pointer transition-colors",
                activeFilters.priority === option && "bg-muted dark:bg-white/10 font-bold"
              )}
            >
              <span className="text-sm">{option}</span>
              {activeFilters.priority === option && <Check className="w-4 h-4 text-primary" />}
            </DropdownMenuItem>
          ))}
          {activeFilters.priority && (
             <>
               <DropdownMenuSeparator className="bg-border/50 dark:bg-white/5" />
               <DropdownMenuItem 
                 onClick={() => onFilterChange("priority", "")}
                 className="px-3 py-2 text-xs text-muted-foreground hover:text-foreground cursor-pointer"
               >
                 Clear Priority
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
