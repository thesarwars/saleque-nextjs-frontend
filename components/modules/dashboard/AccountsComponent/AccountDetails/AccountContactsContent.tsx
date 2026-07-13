"use client";

import React from "react";
import Link from "next/link";
import type { Lead } from "@/lib/lead/types";
import { InitialsAvatar } from "@/components/shared/InitialsAvatar";
import { AddLeadModal } from "@/components/modules/dashboard/LeadsComponent/AddLeadModal/AddLeadModal";
import NumberedPagination from "@/components/shared/NumberedPagination";
import { cn } from "@/lib/utils";

const getStatusColor = (status: string) => {
  switch (status) {
    case "Hot": return "text-[#FF5E15] bg-[#FF5E15]/10";
    case "Qualified": return "text-emerald-500 bg-emerald-500/10";
    case "Warm": return "text-orange-400 bg-orange-400/10";
    case "Natural": return "text-amber-600 bg-amber-600/10";
    case "Cold": return "text-blue-500 bg-blue-500/10";
    default: return "text-muted-foreground bg-muted/10";
  }
};

interface AccountContactsContentProps {
  accountId: string;
  /** The current page's contacts — not the full set; `total` is the true count. */
  contacts: Lead[];
  onContactsChanged: () => void;
  page: number;
  totalPages: number;
  onPageChange: (page: number) => void;
  loading?: boolean;
}

const AccountContactsContentInner = ({
  accountId,
  contacts,
  onContactsChanged,
  page,
  totalPages,
  onPageChange,
  loading = false,
}: AccountContactsContentProps) => {
  return (
    <div className="flex flex-col gap-5 h-full">
      <div className="flex items-center justify-between px-1">
        <h2 className="text-lg font-bold text-foreground dark:text-white tracking-tight">
          Contacts
        </h2>
        <AddLeadModal
          label="Add Contact"
          defaultAccountId={accountId}
          showImport={false}
          onSuccess={onContactsChanged}
        />
      </div>

      <div className="bg-white dark:bg-[#111111] border border-border/50 dark:border-white/5 rounded-2xl shadow-sm divide-y divide-border/40 dark:divide-white/5 overflow-hidden flex-1 h-full min-h-[600px]">
        {contacts.length > 0 ? (
          contacts.map((contact) => (
            <div key={contact.id} className="flex items-center justify-between gap-4 px-6 py-4 hover:bg-muted/5 dark:hover:bg-white/2 transition-colors">
              <div className="flex items-center gap-3 min-w-0">
                <InitialsAvatar name={contact.name} className="w-10 h-10 text-sm" />
                <div className="min-w-0">
                  <Link
                    href={`/lead/${contact.id}`}
                    className="text-sm font-bold text-foreground dark:text-white hover:text-blue-500 transition-colors line-clamp-1"
                  >
                    {contact.name}
                  </Link>
                  <p className="text-xs text-muted-foreground line-clamp-1">
                    {[contact.title, contact.email].filter(Boolean).join(" · ") || "—"}
                  </p>
                </div>
              </div>
              <span className={cn("text-[10px] font-bold px-2.5 py-1 rounded shrink-0", getStatusColor(contact.status))}>
                {contact.status}
              </span>
            </div>
          ))
        ) : (
          <div className="flex items-center justify-center h-full text-center py-10 text-muted-foreground font-medium italic">
            No contacts linked to this account yet
          </div>
        )}
      </div>

      <NumberedPagination
        page={page}
        totalPages={totalPages}
        onPageChange={onPageChange}
        disabled={loading}
        className="pb-2"
      />
    </div>
  );
};

export const AccountContactsContent = React.memo(AccountContactsContentInner);
export default AccountContactsContent;
