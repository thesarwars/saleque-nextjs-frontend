"use client";

import React, { useState } from "react";
import CaretDown from "@/public/assets/saleque-icons/Dropdown";

interface TagGroupCardProps {
  title: string;
  tags: string[];
}

const TagGroupCard = ({ title, tags }: TagGroupCardProps) => {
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
          className={`opacity-40 group-hover:opacity-100 transition-all duration-300 ${isOpen ? "rotate-0" : "-rotate-90"}`} 
        />
      </div>

      <div className={`grid transition-all duration-300 ease-in-out ${isOpen ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"}`}>
        <div className="overflow-hidden">
          <div className="bg-white dark:bg-[#111111] border border-border/50 dark:border-white/5 rounded-2xl p-5 shadow-sm">
            <div className="flex flex-wrap gap-2">
                {tags.length > 0 ? (
                    tags.map((tag, index) => (
                        <span 
                            key={index}
                            className="px-3 py-1.5 rounded-lg bg-muted/50 dark:bg-white/5 border border-border/50 dark:border-white/10 text-xs font-bold text-muted-foreground dark:text-[#9e9e9b] tracking-tight hover:text-foreground dark:hover:text-white transition-colors cursor-default"
                        >
                            {tag}
                        </span>
                    ))
                ) : (
                    <span className="text-xs text-muted-foreground italic px-2">No tags assigned</span>
                )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TagGroupCard;
