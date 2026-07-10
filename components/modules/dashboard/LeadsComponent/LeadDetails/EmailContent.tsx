"use client";

import React, { useEffect, useState } from "react";
import { Loader2, AlertCircle } from "lucide-react";
import Plus from "@/public/assets/saleque-icons/Plus";
import type { Activity as ActivityUI } from "@/components/shared/CommonPageDetailsComponent/types";
import { listActivities } from "@/lib/activity/api";
import EmailItem from "./EmailItem";

interface EmailContentProps {
  parentKind: string;
  parentId: string;
}

/** Strip HTML tags so the inbox-style preview shows clean text, not raw markup. */
function htmlToText(html: string): string {
  if (typeof window === "undefined") return html;
  const doc = new DOMParser().parseFromString(html, "text/html");
  return (doc.body.textContent ?? "").trim();
}

const EmailContentInner = ({ parentKind, parentId }: EmailContentProps) => {
  const [emails, setEmails] = useState<ActivityUI[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Same data source as the Overview timeline (GET /activities) — filtered
  // client-side to the "email" kind (STORY-038 inbound email ingestion).
  useEffect(() => {
    let cancelled = false;
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setLoading(true);
    setError(null);
    listActivities(parentKind as "lead" | "account" | "deal" | "task", parentId, { limit: 50 })
      .then((res) => {
        if (cancelled) return;
        setEmails(res.items.filter((a) => a.type === "Email"));
        setLoading(false);
      })
      .catch((err: unknown) => {
        if (cancelled) return;
        setEmails([]);
        setLoading(false);
        setError(err instanceof Error ? err.message : "Failed to load emails.");
      });
    return () => {
      cancelled = true;
    };
  }, [parentKind, parentId]);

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
        ) : error ? (
          <div className="flex flex-col items-center justify-center py-16 gap-3 text-muted-foreground">
            <AlertCircle className="w-6 h-6 text-red-400" />
            <p className="text-sm">{error}</p>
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
    </div>
  );
};

export const EmailContent = React.memo(EmailContentInner);
export default EmailContent;
