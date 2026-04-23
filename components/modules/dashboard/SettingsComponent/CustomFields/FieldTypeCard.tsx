"use client";

import React from "react";
import { TFieldType } from "./CustomFieldsDemoData";

interface FieldTypeCardProps {
  fieldType: TFieldType;
}

const FieldTypeCard = React.memo(({ fieldType }: FieldTypeCardProps) => {
  return (
    <div className="group flex items-center gap-4 p-4 rounded-2xl bg-muted/20 dark:bg-white/5 border border-border dark:border-white/10 transition-all hover:bg-muted/30 dark:hover:bg-white/10 min-h-[80px]">
      <div className="flex items-center justify-center w-12 h-12 rounded-xl bg-background dark:bg-[#282827] border border-border dark:border-white/10 shadow-sm transition-transform group-hover:scale-105 shrink-0">
        <span className="text-xl font-bold text-foreground dark:text-white">
          {fieldType.icon}
        </span>
      </div>
      <div className="flex-1 min-w-0">
        <h4 className="text-sm font-semibold text-foreground dark:text-white truncate">
          {fieldType.label}
        </h4>
        <p className="text-xs text-muted-foreground line-clamp-1 mt-0.5">
          {fieldType.description}
        </p>
      </div>
    </div>
  );
});

FieldTypeCard.displayName = "FieldTypeCard";

export default FieldTypeCard;
