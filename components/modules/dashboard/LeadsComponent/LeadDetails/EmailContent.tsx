"use client";

import React, { useCallback } from "react";
import { Loader2 } from "lucide-react";
import Plus from "@/public/assets/saleque-icons/Plus";
import type { Activity as ActivityUI } from "@/components/shared/CommonPageDetailsComponent/types";
import { listActivities } from "@/lib/activity/api";
import { useRelatedPage } from "@/hooks/useRelatedPage";
import NumberedPagination from "@/components/shared/NumberedPagination";
import EmailItem from "./EmailItem";

interface EmailContentProps {
  parentKind: string;
  parentId: string;
}

const EMAILS_PAGE_SIZE = 10;

/** Strip HTML tags so the inbox-style preview shows clean text, not raw markup. */
function htmlToText(html: string): string {
  if (typeof window === "undefined") return html;
  const doc = new DOMParser().parseFromString(html, "text/html");
  return (doc.body.textContent ?? "").trim();
}

const EmailContentInner = ({ parentKind, parentId }: EmailContentProps) => {
  // Same data source as the Overview timeline (GET /activities), server-side
  // filtered to the "email" kind (STORY-038 inbound email ingestion) so `total`
  // reflects the email count only, not every activity kind.
  const fetchEmailsPage = useCallback(
    (offset: number, limit: number) =>
      listActivities(parentKind as "lead" | "account" | "deal" | "task", parentId, {
        kind: "email",
        offset,
        limit,
      }),
    [parentKind, parentId]
  );

  const { items: emails, page, totalPages, loading, setPage } = useRelatedPage<ActivityUI>(
    fetchEmailsPage,
    EMAILS_PAGE_SIZE,
    parentId,
    "Failed to load emails."
  );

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
        {loading ? (
          <div className="flex items-center justify-center py-16 text-muted-foreground">
            <Loader2 className="w-5 h-5 animate-spin mr-2" />
            <span className="text-sm">Loading emails…</span>
          </div>
        ) : emails.length > 0 ? (
          emails.map((email) => (
            <EmailItem
              key={email.id}
              email={{
                id: email.id,
                subject: email.title,
                preview: htmlToText(email.description),
                date: email.date,
                // Inbound (forwarded) emails carry no actor; a user-composed
                // outbound email would, so actor presence ⇒ sent.
                status: email.actor ? "sent" : "received",
                isUnread: false,
              }}
            />
          ))
        ) : (
          <div className="flex items-center justify-center h-full p-20 text-muted-foreground italic font-medium">
            No emails recorded yet
          </div>
        )}
      </div>

      {/* Numbered pagination */}
      <NumberedPagination page={page} totalPages={totalPages} onPageChange={setPage} disabled={loading} />
    </div>
  );
};

export const EmailContent = React.memo(EmailContentInner);
export default EmailContent;
