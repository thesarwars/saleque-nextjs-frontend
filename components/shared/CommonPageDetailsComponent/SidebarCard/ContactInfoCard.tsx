"use client";

import React, { useState } from "react";
import CaretDown from "@/public/assets/saleque-icons/Dropdown";
import ContactField from "./ContactField";
import { cn } from "@/lib/utils";
import { ContactFieldData } from "../types";

interface ContactInfoCardProps {
  fields: ContactFieldData[];
}

const ContactInfoCard = ({ fields }: ContactInfoCardProps) => {
  const [isOpen, setIsOpen] = useState(true);

  return (
    <div className="flex flex-col w-full">
      <div 
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center gap-2 group cursor-pointer w-fit mb-6 select-none"
      >
        <h3 className="text-base font-bold text-foreground dark:text-white tracking-tight group-hover:text-blue-500 transition-colors">
          Contact Information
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
            {fields.map((field, index) => {
                const isLastRow = index >= fields.length - (fields.length % 2 === 0 ? 2 : 1);

                return (
                    <ContactField 
                        key={field.label} 
                        label={field.label} 
                        value={field.value} 
                        icon={field.icon}
                        className={cn(
                            "px-6 py-6",
                            !isLastRow && "border-b border-border/50 dark:border-white/5"
                        )}
                    />
                );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ContactInfoCard;
