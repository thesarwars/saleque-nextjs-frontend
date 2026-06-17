import type { Metadata } from "next";
import { UnmatchedInboxPage } from "@/components/modules/dashboard/UnmatchedInbox/UnmatchedInboxPage";

export const metadata: Metadata = {
  title: "Inbox — Saleque CRM",
  description: "Unmatched inbound emails awaiting triage.",
};

export default function InboxPage() {
  return <UnmatchedInboxPage />;
}
