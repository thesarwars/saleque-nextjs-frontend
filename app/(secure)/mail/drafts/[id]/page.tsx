"use client";

import React, { use } from "react";
import MailConversationDetailContainer from "@/components/modules/dashboard/MailBox/MailConversationDetailContainer";

interface DraftDetailPageProps {
  params: Promise<{ id: string }>;
}

export default function DraftDetailPage({ params }: DraftDetailPageProps) {
  const { id } = use(params);
  return <MailConversationDetailContainer folder="drafts" conversationId={id} />;
}
