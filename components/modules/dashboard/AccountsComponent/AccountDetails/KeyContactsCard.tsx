"use client";

import React, { useState } from "react";
import Link from "next/link";
import CaretDown from "@/public/assets/saleque-icons/Dropdown";
import { InitialsAvatar } from "@/components/shared/InitialsAvatar";
import type { Lead } from "@/lib/lead/types";
import { cn } from "@/lib/utils";

const MAX_KEY_CONTACTS = 4;

interface KeyContactsCardProps {
  /** Already capped to the first MAX_KEY_CONTACTS by the caller. */
  contacts: Lead[];
  /** The account's full contact count — `contacts` is only the first few. */
  total: number;
}

const KeyContactsCardInner = ({ contacts, total }: KeyContactsCardProps) => {
  const [isOpen, setIsOpen] = useState(true);
  const keyContacts = contacts.slice(0, MAX_KEY_CONTACTS);

  return (
    <div className="flex flex-col w-full">
      <div
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center gap-2 group cursor-pointer w-fit mb-6 select-none"
      >
        <h3 className="text-base font-bold text-foreground dark:text-white tracking-tight group-hover:text-blue-500 transition-colors">
          Key Contacts {total > 0 && `(${total})`}
        </h3>
        <CaretDown
          width={18}
          height={18}
          color="currentColor"
          className={cn(
            "opacity-40 group-hover:opacity-100 transition-all duration-300",
            !isOpen && "-rotate-90"
          )}
        />
      </div>

      <div
        className={cn(
          "grid transition-all duration-300 ease-in-out",
          isOpen ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"
        )}
      >
        <div className="overflow-hidden">
          <div className="bg-white dark:bg-[#111111] border border-border/50 dark:border-white/5 rounded-2xl shadow-sm divide-y divide-border/50 dark:divide-white/5 overflow-hidden">
            {keyContacts.length > 0 ? (
              keyContacts.map((contact) => (
                <Link
                  key={contact.id}
                  href={`/lead/${contact.id}`}
                  className="p-4 flex items-center gap-4 hover:bg-muted/50 dark:hover:bg-white/5 transition-colors group/contact"
                >
                  <InitialsAvatar name={contact.name} className="w-10 h-10 text-sm shrink-0" />
                  <div className="flex flex-col min-w-0">
                    <span className="text-sm font-bold text-foreground dark:text-white truncate tracking-tight group-hover/contact:text-blue-500 transition-colors">
                      {contact.name}
                    </span>
                    <span className="text-[11px] text-muted-foreground truncate font-medium mt-0.5 opacity-80">
                      {[contact.title, contact.email].filter(Boolean).join(" · ") || "—"}
                    </span>
                  </div>
                </Link>
              ))
            ) : (
              <div className="p-8 text-center text-muted-foreground italic text-xs">
                No key contacts yet.
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export const KeyContactsCard = React.memo(KeyContactsCardInner);
export default KeyContactsCard;
