"use client";

import React, { useState } from "react";
import CaretDown from "@/public/assets/saleque-icons/Dropdown";
import type { CustomFieldValue } from "@/lib/custom-field/types";

function formatValue(value: unknown, fieldType: string): string {
  if (value === null || value === undefined || value === "") return "—";
  if (fieldType === "boolean") return value ? "Yes" : "No";
  if (fieldType === "date") {
    const d = new Date(String(value));
    return isNaN(d.getTime()) ? String(value) : d.toLocaleDateString(undefined, { year: "numeric", month: "short", day: "numeric" });
  }
  if (Array.isArray(value)) return value.join(", ");
  return String(value);
}

interface Props {
  values: CustomFieldValue[];
}

const CustomFieldValuesCard = ({ values }: Props) => {
  const [isOpen, setIsOpen] = useState(true);

  if (values.length === 0) return null;

  return (
    <div className="flex flex-col w-full">
      <div
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center gap-2 group cursor-pointer w-fit mb-6 select-none"
      >
        <h3 className="text-base font-bold text-foreground dark:text-white tracking-tight group-hover:text-blue-500 transition-colors">
          Custom Fields
        </h3>
        <CaretDown
          width={18} height={18} color="currentColor"
          className={`opacity-40 group-hover:opacity-100 transition-all duration-300 ${isOpen ? "rotate-0" : "-rotate-90"}`}
        />
      </div>

      <div className={`grid transition-all duration-300 ease-in-out ${isOpen ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"}`}>
        <div className="overflow-hidden">
          <div className="bg-white dark:bg-[#111111] border border-border/50 dark:border-white/5 rounded-2xl shadow-sm divide-y divide-border/30 dark:divide-white/5">
            {values.map(({ field, value }) => (
              <div key={field.id} className="flex items-center justify-between px-5 py-3 gap-4">
                <span className="text-xs font-medium text-muted-foreground shrink-0">{field.name}</span>
                <span className="text-sm text-foreground dark:text-white/90 text-right truncate">
                  {formatValue(value, field.fieldType)}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default CustomFieldValuesCard;
