"use client";

import React, { createContext, useContext, useState, useMemo } from "react";
import { Conversation, Message } from "./types";
import { MOCK_CONVERSATIONS } from "./mockData";

interface MailContextProps {
  conversations: Conversation[];
  unreadCounts: Record<string, number>;
  isComposeOpen: boolean;
  setIsComposeOpen: (open: boolean) => void;
  markAsRead: (id: string) => void;
  deleteMessage: (convId: string, msgId: string) => void;
  addReply: (convId: string, msgId: string, bodyContent: string) => void;
  addForward: (convId: string, msgId: string, toList: string, comment: string) => void;
  sendCompose: (data: { to: string; cc?: string; bcc?: string; subject: string; body: string }) => void;
}

const MailContext = createContext<MailContextProps | undefined>(undefined);

export const MailProvider = ({ children }: { children: React.ReactNode }) => {
  const [conversations, setConversations] = useState<Conversation[]>(MOCK_CONVERSATIONS);
  const [isComposeOpen, setIsComposeOpen] = useState(false);

  // Compute Unread Counts
  const unreadCounts = useMemo(() => {
    const counts: Record<string, number> = {
      inbox: 0,
      sent: 0,
      scheduled: 0,
      important: 0,
      bin: 0,
    };

    conversations.forEach((conv) => {
      const unreadCount = conv.messages.filter((m) => !m.isRead).length;
      if (unreadCount > 0 && counts[conv.folder] !== undefined) {
        counts[conv.folder] += unreadCount;
      }
    });

    return counts;
  }, [conversations]);

  const markAsRead = (id: string) => {
    setConversations((prev) =>
      prev.map((conv) => {
        if (conv.id === id) {
          return {
            ...conv,
            messages: conv.messages.map((msg) => ({ ...msg, isRead: true })),
          };
        }
        return conv;
      })
    );
  };

  const deleteMessage = (convId: string, msgId: string) => {
    setConversations((prev) => {
      const updated = prev.map((conv) => {
        if (conv.id === convId) {
          const remainingMessages = conv.messages.filter((m) => m.id !== msgId);
          return {
            ...conv,
            messages: remainingMessages,
            totalCount: remainingMessages.length,
          };
        }
        return conv;
      });

      return updated.filter((conv) => conv.totalCount > 0);
    });
  };

  const addReply = (convId: string, msgId: string, bodyContent: string) => {
    const targetConv = conversations.find((c) => c.id === convId);
    if (!targetConv) return;

    const targetMsg = targetConv.messages.find((m) => m.id === msgId);
    if (!targetMsg) return;

    const newReply: Message = {
      id: `msg-reply-${Date.now()}`,
      conversationId: convId,
      subject: `Re: ${targetConv.topic}`,
      from: { name: "Arfaz Ahamed", email: "arfazahamed31@gmail.com" },
      toRecipients: [targetMsg.from],
      bodyPreview: bodyContent.replace(/<[^>]*>/g, "").slice(0, 100),
      body: {
        contentType: "HTML",
        content: bodyContent,
      },
      isRead: true,
      isDraft: false,
      hasAttachments: false,
      attachments: [],
      importance: "normal",
      receivedDateTime: new Date().toISOString(),
      sentDateTime: new Date().toISOString(),
    };

    setConversations((prev) =>
      prev.map((conv) => {
        if (conv.id === convId) {
          return {
            ...conv,
            messages: [...conv.messages, newReply],
            totalCount: conv.totalCount + 1,
          };
        }
        return conv;
      })
    );
  };

  const addForward = (convId: string, msgId: string, toList: string, comment: string) => {
    const targetConv = conversations.find((c) => c.id === convId);
    if (!targetConv) return;

    const targetMsg = targetConv.messages.find((m) => m.id === msgId);
    if (!targetMsg) return;

    const recipients = toList.split(",").map((email) => ({
      email: email.trim(),
      name: email.trim().split("@")[0],
    }));

    const forwardedContent = `
      ${comment ? `<p>${comment}</p><hr/>` : ""}
      <p>---------- Forwarded message ---------</p>
      <p>From: <strong>${targetMsg.from.name}</strong> &lt;${targetMsg.from.email}&gt;</p>
      <p>Date: ${new Date(targetMsg.receivedDateTime).toLocaleString()}</p>
      <p>Subject: ${targetMsg.subject}</p>
      <p>To: ${targetMsg.toRecipients.map((r) => r.email).join(", ")}</p>
      <br/>
      <div>${targetMsg.body.content}</div>
    `;

    const newSentConv: Conversation = {
      id: `conv-fwd-${Date.now()}`,
      topic: `Fwd: ${targetConv.topic}`,
      folder: "sent",
      totalCount: 1,
      messages: [
        {
          id: `msg-fwd-${Date.now()}`,
          conversationId: `conv-fwd-${Date.now()}`,
          subject: `Fwd: ${targetConv.topic}`,
          from: { name: "Arfaz Ahamed", email: "arfazahamed31@gmail.com" },
          toRecipients: recipients,
          bodyPreview: `Fwd: ${targetConv.topic}`,
          body: {
            contentType: "HTML",
            content: forwardedContent,
          },
          isRead: true,
          isDraft: false,
          hasAttachments: targetMsg.hasAttachments,
          attachments: targetMsg.attachments,
          importance: "normal",
          receivedDateTime: new Date().toISOString(),
          sentDateTime: new Date().toISOString(),
        },
      ],
    };

    setConversations((prev) => [...prev, newSentConv]);
    alert(`Email successfully forwarded to ${toList}!`);
  };

  const sendCompose = (data: {
    to: string;
    cc?: string;
    bcc?: string;
    subject: string;
    body: string;
  }) => {
    const recipients = data.to.split(",").map((email) => ({
      email: email.trim(),
      name: email.trim().split("@")[0],
    }));

    const newConv: Conversation = {
      id: `conv-new-${Date.now()}`,
      topic: data.subject,
      folder: "sent",
      totalCount: 1,
      messages: [
        {
          id: `msg-new-${Date.now()}`,
          conversationId: `conv-new-${Date.now()}`,
          subject: data.subject,
          from: { name: "Arfaz Ahamed", email: "arfazahamed31@gmail.com" },
          toRecipients: recipients,
          bodyPreview: data.body.replace(/<[^>]*>/g, "").slice(0, 100),
          body: {
            contentType: "HTML",
            content: data.body,
          },
          isRead: true,
          isDraft: false,
          hasAttachments: false,
          attachments: [],
          importance: "normal",
          receivedDateTime: new Date().toISOString(),
          sentDateTime: new Date().toISOString(),
        },
      ],
    };

    setConversations((prev) => [newConv, ...prev]);
    setIsComposeOpen(false);
  };

  return (
    <MailContext.Provider
      value={{
        conversations,
        unreadCounts,
        isComposeOpen,
        setIsComposeOpen,
        markAsRead,
        deleteMessage,
        addReply,
        addForward,
        sendCompose,
      }}
    >
      {children}
    </MailContext.Provider>
  );
};

export const useMail = () => {
  const context = useContext(MailContext);
  if (!context) {
    throw new Error("useMail must be used within a MailProvider");
  }
  return context;
};
