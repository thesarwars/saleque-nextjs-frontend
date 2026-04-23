"use client";

import React from "react";
import { cn } from "@/lib/utils";

interface ContactFieldProps {
  label: string;
  value: string | number;
  icon: React.ReactNode;
  className?: string;
}

const ContactField = ({ label, value, icon, className }: ContactFieldProps) => {
  return (
    <div className={cn("flex items-center gap-4 group/field transition-all", className)}>
      <div className="w-5.5 h-5.5 flex items-center justify-center shrink-0 text-foreground dark:text-white group-hover/field:text-blue-500 transition-colors">
        {icon}
      </div>
      <div className="flex flex-col gap-0.5 min-w-0">
        <span className="text-[12px] font-bold text-foreground dark:text-white tracking-tight leading-none">{label}</span>
        <span className="text-[11px] font-medium text-muted-foreground group-hover/field:text-foreground dark:group-hover:text-white transition-colors truncate">
          {typeof value === "number" ? `$${value.toLocaleString()}` : (value || "Not provided")}
        </span>
      </div>
    </div>
  );
};

export default React.memo(ContactField);
