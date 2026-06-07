"use client";

import React, { useState, useMemo } from "react";
import MailSidebar from "./MailSidebar";
import MailHeader from "./MailHeader";
import EmailList from "./EmailList";
import ConversationDetail from "./ConversationDetail";
import ComposeWindow from "./ComposeWindow";
import { MOCK_CONVERSATIONS } from "./mockData";
import { Conversation, Message } from "./types";

interface MailBoxViewProps {
  initialFolder?: "inbox" | "sent" | "drafts" | "scheduled" | "important" | "bin";
}

export const MailBoxView = ({ initialFolder = "inbox" }: MailBoxViewProps) => {
  const [conversations, setConversations] = useState<Conversation[]>(MOCK_CONVERSATIONS);
  const [currentFolder, setCurrentFolder] = useState<"inbox" | "sent" | "drafts" | "scheduled" | "important" | "bin">(initialFolder);
  const [selectedConversationId, setSelectedConversationId] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<"all" | "read" | "unread">("all");
  const [isComposeOpen, setIsComposeOpen] = useState(false);



  // Compute Unread Counts
  const unreadCounts = useMemo(() => {
    const counts: Record<string, number> = {
      inbox: 0,
      sent: 0,
      drafts: 0,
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

  // Filtered Conversations
  const filteredConversations = useMemo(() => {
    return conversations.filter((conv) => {
      // 1. Check Folder
      if (conv.folder !== currentFolder) return false;

      // 2. Check Read/Unread filter
      const hasUnread = conv.messages.some((m) => !m.isRead);
      if (statusFilter === "unread" && !hasUnread) return false;
      if (statusFilter === "read" && hasUnread) return false;

      // 3. Search Query Check
      if (searchQuery.trim() !== "") {
        const query = searchQuery.toLowerCase();
        const matchesTopic = conv.topic.toLowerCase().includes(query);
        const matchesMessages = conv.messages.some(
          (m) =>
            m.from.name.toLowerCase().includes(query) ||
            m.from.email.toLowerCase().includes(query) ||
            m.bodyPreview.toLowerCase().includes(query) ||
            m.body.content.toLowerCase().includes(query)
        );
        return matchesTopic || matchesMessages;
      }

      return true;
    });
  }, [conversations, currentFolder, statusFilter, searchQuery]);

  const selectedConversation = useMemo(() => {
    if (!selectedConversationId) return null;
    return conversations.find((c) => c.id === selectedConversationId) || null;
  }, [conversations, selectedConversationId]);

  // Mark all messages as read when opening a conversation
  const handleConversationSelect = (id: string) => {
    setSelectedConversationId(id);
    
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

  // Actions
  const handleDeleteMessage = (convId: string, msgId: string) => {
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

      // Filter out conversations with 0 messages, or send the entire conv to bin if desired
      return updated.filter((conv) => {
        if (conv.totalCount === 0) {
          // If we deleted the last message, delete the conversation
          if (convId === selectedConversationId) {
            setSelectedConversationId(null);
          }
          return false;
        }
        return true;
      });
    });
  };

  const handleAddReply = (convId: string, msgId: string, bodyContent: string) => {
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

  const handleAddForward = (convId: string, msgId: string, toList: string, comment: string) => {
    const targetConv = conversations.find((c) => c.id === convId);
    if (!targetConv) return;

    const targetMsg = targetConv.messages.find((m) => m.id === msgId);
    if (!targetMsg) return;

    // Create a forward email in the Sent folder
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

  const handleComposeSend = (data: {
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
    <div className="flex-1 flex flex-col md:flex-row h-full overflow-hidden bg-slate-50 dark:bg-[#080808] transition-colors duration-200">
      {/* Sidebar View */}
      <MailSidebar
        currentFolder={currentFolder}
        onFolderChange={(folder) => {
          setCurrentFolder(folder);
          setSelectedConversationId(null);
        }}
        onComposeClick={() => setIsComposeOpen(true)}
        unreadCounts={unreadCounts}
      />

      {/* Main Mail Viewport */}
      <div className="flex-1 flex flex-col min-w-0 bg-white dark:bg-[#111111] md:m-4 md:rounded-2xl md:border border-border/60 dark:border-border/40 shadow-sm overflow-hidden transition-all">
        {selectedConversation ? (
          <ConversationDetail
            conversation={selectedConversation}
            onBack={() => setSelectedConversationId(null)}
            onDeleteMessage={handleDeleteMessage}
            onAddReply={handleAddReply}
            onAddForward={handleAddForward}
          />
        ) : (
          <div className="flex-1 flex flex-col h-full overflow-hidden">
            <MailHeader
              searchQuery={searchQuery}
              onSearchChange={setSearchQuery}
              statusFilter={statusFilter}
              onStatusFilterChange={setStatusFilter}
            />
            <EmailList
              conversations={filteredConversations}
              onConversationSelect={handleConversationSelect}
            />
          </div>
        )}
      </div>

      {/* Compose Email Floating Modal */}
      <ComposeWindow
        isOpen={isComposeOpen}
        onClose={() => setIsComposeOpen(false)}
        onSend={handleComposeSend}
      />
    </div>
  );
};
export default MailBoxView;
