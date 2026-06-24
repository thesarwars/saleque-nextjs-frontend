"use client";

import React from "react";
import Plus from "@/public/assets/saleque-icons/Plus";
import type { Lead } from "@/lib/lead/types";
import EmailItem from "./EmailItem";

interface EmailContentProps {
  emails: Lead["emails"];
}

const EmailContentInner = ({ emails }: EmailContentProps) => {
  return (
    <div className="flex flex-col gap-5 h-full">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-bold text-foreground dark:text-white tracking-tight">
          Email Interactions
        </h2>
        <button className="flex items-center gap-2 text-xs font-bold text-blue-500 hover:text-blue-400 transition-colors p-1.5 rounded-lg hover:bg-blue-500/10 active:scale-95">
          <Plus width={15} height={15} color="currentColor" />
          Compose
        </button>
      </div>

      <div className="bg-white dark:bg-[#111111] border border-border/50 dark:border-white/5 rounded-2xl shadow-sm divide-y divide-white/10 overflow-hidden flex-1 h-full min-h-[600px]">
        {emails.length > 0 ? (
          emails.map((email) => (
            <EmailItem key={email.id} email={email} />
          ))
        ) : (
          <div className="flex items-center justify-center h-full p-20 text-muted-foreground italic font-medium">
            No emails recorded yet
          </div>
        )}
      </div>
    </div>
  );
};

export const EmailContent = React.memo(EmailContentInner);
export default EmailContent;
