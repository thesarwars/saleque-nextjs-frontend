"use client";

import React, { useMemo, useState } from "react";
import { useRouter, usePathname } from "next/navigation";
import {
  Inbox,
  Send,
  PenLine,
  Clock,
  AlertCircle,
  Trash2,
  Plus,
  ChevronDown,
} from "lucide-react";
import { cn } from "@/lib/utils";
import MailSidebar from "@/components/modules/dashboard/MailBox/MailSidebar";
import ComposeWindow from "@/components/modules/dashboard/MailBox/ComposeWindow";
import { MailProvider, useMail } from "@/components/modules/dashboard/MailBox/MailContext";

type FolderType = "inbox" | "sent" | "drafts" | "scheduled" | "important" | "bin";

const FOLDER_META: Record<FolderType, { label: string; icon: React.ElementType }> = {
  inbox: { label: "Inbox", icon: Inbox },
  sent: { label: "Sent", icon: Send },
  drafts: { label: "Drafts", icon: PenLine },
  scheduled: { label: "Scheduled", icon: Clock },
  important: { label: "Important", icon: AlertCircle },
  bin: { label: "Bin", icon: Trash2 },
};

function MailLayoutContent({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const { unreadCounts, isComposeOpen, setIsComposeOpen, sendCompose } = useMail();
  const [isFolderDrawerOpen, setIsFolderDrawerOpen] = useState(false);

  // Extract current folder from pathname: e.g. /mail/sent -> sent
  const currentFolder: FolderType = useMemo(() => {
    const parts = pathname.split("/");
    const mailPartIndex = parts.indexOf("mail");
    if (mailPartIndex !== -1 && parts[mailPartIndex + 1]) {
      const folder = parts[mailPartIndex + 1] as FolderType;
      if (["inbox", "sent", "drafts", "scheduled", "important", "bin"].includes(folder)) {
        return folder;
      }
    }
    return "inbox";
  }, [pathname]);

  // A detail route (e.g. /mail/inbox/123) renders its own header + back button,
  // so the mobile folder toolbar / compose FAB are only shown on list views.
  const isDetailView = useMemo(() => {
    const parts = pathname.split("/").filter(Boolean);
    return parts[0] === "mail" && parts.length >= 3;
  }, [pathname]);

  const handleFolderChange = (folder: FolderType) => {
    router.push(`/mail/${folder}`);
  };

  const ActiveIcon = FOLDER_META[currentFolder].icon;

  return (
    <div className="h-full w-full overflow-hidden flex flex-col lg:flex-row bg-slate-50 dark:bg-[#080808] transition-colors duration-200">
      {/* Docked folder rail — desktop only */}
      <div className="hidden lg:flex w-60 shrink-0 flex-col h-full overflow-y-auto border-r border-border/60 dark:border-border/40 scrollbar-thin">
        <MailSidebar
          currentFolder={currentFolder}
          onFolderChange={handleFolderChange}
          onComposeClick={() => setIsComposeOpen(true)}
          unreadCounts={unreadCounts}
        />
      </div>

      {/* Folder drawer — mobile/tablet only */}
      <div
        className={cn("lg:hidden", !isFolderDrawerOpen && "pointer-events-none")}
        aria-hidden={!isFolderDrawerOpen}
      >
        <div
          onClick={() => setIsFolderDrawerOpen(false)}
          className={cn(
            "fixed inset-0 z-50 bg-black/40 backdrop-blur-sm transition-opacity duration-300",
            isFolderDrawerOpen ? "opacity-100" : "opacity-0"
          )}
        />
        <div
          className={cn(
            "fixed inset-y-0 left-0 z-50 w-[280px] max-w-[85vw] bg-white dark:bg-[#111111] border-r border-border/60 dark:border-border/40 shadow-2xl overflow-y-auto scrollbar-thin transition-transform duration-300 ease-in-out",
            isFolderDrawerOpen ? "translate-x-0" : "-translate-x-full"
          )}
        >
          <MailSidebar
            currentFolder={currentFolder}
            onFolderChange={(folder) => {
              handleFolderChange(folder);
              setIsFolderDrawerOpen(false);
            }}
            onComposeClick={() => {
              setIsComposeOpen(true);
              setIsFolderDrawerOpen(false);
            }}
            unreadCounts={unreadCounts}
          />
        </div>
      </div>

      {/* Content column (list / detail routes) */}
      <div className="flex-1 flex flex-col min-w-0 h-full overflow-hidden">
        {/* Mobile mail toolbar with folder switcher */}
        {!isDetailView && (
          <div className="lg:hidden shrink-0 flex items-center gap-3 px-3 py-2.5 border-b border-border/60 dark:border-border/40 bg-white dark:bg-[#111111]">
            <button
              onClick={() => setIsFolderDrawerOpen(true)}
              className="flex items-center gap-2 px-3 py-1.5 rounded-lg border border-border/60 dark:border-border/40 text-sm font-semibold text-foreground hover:bg-muted/50 dark:hover:bg-muted/20 transition-colors"
            >
              <ActiveIcon size={16} className="text-blue-600 dark:text-blue-400" />
              <span>{FOLDER_META[currentFolder].label}</span>
              <ChevronDown size={15} className="text-muted-foreground" />
            </button>
          </div>
        )}

        <div className="flex-1 min-h-0 overflow-hidden">{children}</div>
      </div>

      {/* Compose FAB — mobile/tablet, list views only */}
      {!isDetailView && (
        <button
          onClick={() => setIsComposeOpen(true)}
          aria-label="Compose email"
          className="lg:hidden fixed bottom-20 right-4 z-40 w-14 h-14 rounded-full bg-blue-600 hover:bg-blue-700 text-white shadow-lg flex items-center justify-center transition-all active:scale-95"
        >
          <Plus size={24} />
        </button>
      )}

      {/* Floating Compose Email Window */}
      <ComposeWindow
        isOpen={isComposeOpen}
        onClose={() => setIsComposeOpen(false)}
        onSend={sendCompose}
      />
    </div>
  );
}

export default function MailLayout({ children }: { children: React.ReactNode }) {
  return (
    <MailProvider>
      <MailLayoutContent>{children}</MailLayoutContent>
    </MailProvider>
  );
}
