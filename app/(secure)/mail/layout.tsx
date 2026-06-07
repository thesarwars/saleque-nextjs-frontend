"use client";

import React, { useMemo } from "react";
import { useRouter, usePathname } from "next/navigation";
import MailSidebar from "@/components/modules/dashboard/MailBox/MailSidebar";
import ComposeWindow from "@/components/modules/dashboard/MailBox/ComposeWindow";
import { MailProvider, useMail } from "@/components/modules/dashboard/MailBox/MailContext";

type FolderType = "inbox" | "sent" | "drafts" | "scheduled" | "important" | "bin";

function MailLayoutContent({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const { unreadCounts, isComposeOpen, setIsComposeOpen, sendCompose } = useMail();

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

  const handleFolderChange = (folder: FolderType) => {
    router.push(`/mail/${folder}`);
  };

  return (
    <div className="h-[calc(100vh-80px)] w-full overflow-hidden flex flex-col md:flex-row bg-slate-50 dark:bg-[#080808] transition-colors duration-200">
      {/* Sidebar View (Independently scrollable) */}
      <div className="w-full md:w-60 shrink-0 flex flex-col h-auto md:h-full md:overflow-y-auto border-b md:border-b-0 md:border-r border-border/60 dark:border-border/40 scrollbar-thin">
        <MailSidebar
          currentFolder={currentFolder}
          onFolderChange={handleFolderChange}
          onComposeClick={() => setIsComposeOpen(true)}
          unreadCounts={unreadCounts}
        />
      </div>

      {/* Main Mail Routing Children Viewport */}
      <div className="flex-1 flex flex-col min-w-0 h-full overflow-hidden">
        {children}
      </div>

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
