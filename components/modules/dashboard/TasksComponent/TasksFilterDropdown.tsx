"use client";

import React from "react";
// import StageDiamond from "@/public/assets/saleque-icons/StageDiamond";
import PriorityFlag from "@/public/assets/saleque-icons/PriorityFlag";
import TwoUser from "@/public/assets/saleque-icons/TwoUser";

import {
  DropdownMenuSub,
  DropdownMenuSubTrigger,
  DropdownMenuSubContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
} from "@/components/ui/dropdown-menu";
import { Check } from "lucide-react";
import Image from "next/image";
import User from "@/public/assets/saleque-icons/User";
import { cn } from "@/lib/utils";

interface TasksFilterDropdownProps {
  onFilterChange: (type: "status" | "priority" | "assignee" | "filter", value: string) => void;
  activeFilters: {
    status: string;
    priority: string;
    assignee: string;
    filter: string;
  };
}

// const statusOptions = ["High", "Low", "To Do", "In Progress", "Completed"];
const priorityOptions = ["High", "Medium", "Low"];
const assigneeOptions = [
  { name: "David Thompson", image: "/assets/avatar.jpeg" },
  { name: "Sarah Johnson", image: "" }, 
  { name: "Michael Chen", image: "" }
];


export const TasksFilterDropdownItems = ({ 
  onFilterChange, 
  activeFilters 
}: TasksFilterDropdownProps) => {
  return (
    <>
      {/* Status Sub-menu */}
      {/* <DropdownMenuSub>
        <DropdownMenuSubTrigger className="flex items-center gap-3 px-3 py-2 cursor-pointer">
          <StageDiamond width={18} height={18} className="text-muted-foreground" />
          <span className="font-medium">Stage</span>
        </DropdownMenuSubTrigger>
        <DropdownMenuSubContent className="min-w-[170px] bg-white dark:bg-[#121212] border-border/50 dark:border-white/10 shadow-xl">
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
                 Clear Stage
               </DropdownMenuItem>
             </>
          )}
        </DropdownMenuSubContent>
      </DropdownMenuSub> */}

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

      {/* Assignee Sub-menu */}
      <DropdownMenuSub>
        <DropdownMenuSubTrigger className="flex items-center gap-3 px-3 py-2 cursor-pointer">
          <TwoUser width={18} height={18} className="text-muted-foreground" />
          <span className="font-medium">Assignee</span>
        </DropdownMenuSubTrigger>
        <DropdownMenuSubContent className="min-w-[180px] bg-white dark:bg-[#121212] border-border/50 dark:border-white/10 shadow-xl">
          {assigneeOptions.map((option) => (
            <DropdownMenuItem
              key={option.name}
              onClick={() => onFilterChange("assignee", option.name)}
              className={cn(
                "flex items-center justify-between px-3 py-2 cursor-pointer transition-colors",
                activeFilters.assignee === option.name && "bg-muted dark:bg-white/10 font-bold"
              )}
            >
              <div className="flex items-center gap-2">
                <div className="w-6 h-6 rounded-full overflow-hidden relative border border-border/50 bg-muted/50 flex items-center justify-center shrink-0">
                  {option.image ? (
                    <Image
                      src={option.image}
                      alt={option.name}
                      fill
                      className="object-cover"
                    />
                  ) : (
                    <User width={14} height={14} className="text-muted-foreground" />
                  )}
                </div>
                <span className="text-sm">{option.name}</span>
              </div>
              {activeFilters.assignee === option.name && <Check className="w-4 h-4 text-primary" />}
            </DropdownMenuItem>
          ))}
          {activeFilters.assignee && (
             <>
               <DropdownMenuSeparator className="bg-border/50 dark:bg-white/5" />
               <DropdownMenuItem 
                 onClick={() => onFilterChange("assignee", "")}
                 className="px-3 py-2 text-xs text-muted-foreground hover:text-foreground cursor-pointer"
               >
                 Clear Assignee
               </DropdownMenuItem>
             </>
          )}
        </DropdownMenuSubContent>
      </DropdownMenuSub>

    </>
  );
};
