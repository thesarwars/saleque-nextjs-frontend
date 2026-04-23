"use client";

import React from "react";
import Email from "@/public/assets/saleque-icons/Email";

interface EmailItemProps {
  email: {
    id: string;
    subject: string;
    preview: string;
    date: string;
    status: "sent" | "received";
    isUnread: boolean;
  };
}

const EmailItemInner = ({ email }: EmailItemProps) => {
  return (
    <div className={`px-6 py-5 flex items-start gap-4 group hover:bg-white/5 transition-all cursor-pointer relative ${email.isUnread ? "bg-blue-500/5" : ""}`}>
      {email.isUnread && (
        <div className="absolute left-1.5 top-1/2 -translate-y-1/2 w-1 h-8 bg-blue-500 rounded-full" />
      )}
      
      <div className={`shrink-0 mt-1 ${email.status === "sent" ? "text-muted-foreground" : "text-blue-500"}`}>
        <Email width={22} height={22} color="currentColor" />
      </div>

      <div className="flex flex-col gap-1 flex-1 min-w-0">
        <div className="flex items-center justify-between gap-4 w-full">
          <span className={`text-sm tracking-tight truncate ${email.isUnread ? "font-bold text-foreground dark:text-white" : "font-semibold text-muted-foreground group-hover:text-foreground dark:group-hover:text-white"}`}>
            {email.subject}
          </span>
          <span className="text-[11px] font-medium text-muted-foreground shrink-0 uppercase tracking-wider">
            {email.date.split(",")[0]}
          </span>
        </div>
        <p className="text-[11px] font-medium text-muted-foreground line-clamp-1 group-hover:text-foreground/80 dark:group-hover:text-white/60 transition-colors leading-relaxed">
          {email.preview}
        </p>
      </div>
    </div>
  );
};

export const EmailItem = React.memo(EmailItemInner);
export default EmailItem;
