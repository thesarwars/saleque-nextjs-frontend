import type { Metadata } from "next";
import { UnmatchedInboxPage } from "@/components/modules/dashboard/UnmatchedInbox/UnmatchedInboxPage";

export const metadata: Metadata = {
  title: "Unmatched — Saleque CRM",
  description: "Unmatched inbound emails awaiting triage.",
};

export default function UnmatchedMailPage() {
  return <UnmatchedInboxPage />;
}
