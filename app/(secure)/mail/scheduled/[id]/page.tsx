"use client";

import React, { use } from "react";
import MailConversationDetailContainer from "@/components/modules/dashboard/MailBox/MailConversationDetailContainer";

interface EmailDetailPageProps {
  params: Promise<{ id: string }>;
}

export default function ScheduledDetailPage({ params }: EmailDetailPageProps) {
  const { id } = use(params);
  return <MailConversationDetailContainer folder="scheduled" conversationId={id} />;
}
