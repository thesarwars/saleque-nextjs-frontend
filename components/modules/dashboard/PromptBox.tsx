"use client";

import React from "react";
import Send from "@/public/assets/saleque-icons/Send";
import { cn } from "@/lib/utils";

interface PromptBoxProps {
  className?: string;
}

export const PromptBox: React.FC<PromptBoxProps> = ({ className }) => {
  return (
    <div className={cn("relative p-[1px] rounded-[12px] bg-gradient-to-r from-[#FF5E15] via-[#F42AA4] to-[#576BFF]", className)}>
        <div className="w-[780px] h-[125px] p-6 rounded-[11px] bg-[#ffffff] dark:bg-[#111111] flex flex-col justify-between relative">
            <textarea 
                placeholder="Ask, search, or make anything..."
                className="w-full h-full bg-transparent border-none outline-none resize-none text-sm text-foreground placeholder:text-muted-foreground"
            />
            <button className="absolute bottom-4 right-4 p-2 hover:bg-muted rounded-lg transition-colors group">
                <Send className="w-5 h-5 text-muted-foreground group-hover:text-foreground transition-colors" />
            </button>
        </div>
    </div>
  );
};
