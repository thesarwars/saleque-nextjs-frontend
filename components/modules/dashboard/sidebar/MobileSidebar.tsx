/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import React, { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import { X } from "lucide-react";
import ArrowDown from "@/public/assets/saleque-icons/ArrowDown";
import Search from "@/public/assets/saleque-icons/Search";
import Inbox from "@/public/assets/saleque-icons/Inbox";
// Phase 2: Email (Unmatched) and NotificationBell (Inbox) icons are unused while those nav items are hidden — restore in phase 2
// import Email from "@/public/assets/saleque-icons/Email";
// import NotificationBell from "@/public/assets/saleque-icons/NotificationBell";
import CalendarNew from "@/public/assets/saleque-icons/CalendarNew";
import Analytics from "@/public/assets/saleque-icons/Analytics";
import LeadChart from "@/public/assets/saleque-icons/LeadChart";
import User from "@/public/assets/saleque-icons/User";
import Deals from "@/public/assets/saleque-icons/Deals";
import ListChecks from "@/public/assets/saleque-icons/ListChecks";
import HomeIcon from "@/public/assets/saleque-icons/HomeIcon";
import AddUser from "@/public/assets/saleque-icons/AddUser";
import PropertyFile from "@/public/assets/saleque-icons/PropertyFile";
import Settings from "@/public/assets/saleque-icons/Settings";
import Delete from "@/public/assets/saleque-icons/Delete";
import QueryCircle from "@/public/assets/saleque-icons/QueryCircle";
import { Can } from "@/components/shared/Can";
import { WorkspaceDropdown } from "./WorkspaceDropdown";
import { getActiveWorkspaceId } from "@/lib/auth/userProfile";
import { SettingsDropup } from "./SettingsDropup";
import { KeyboardShortcutsModal } from "./KeyboardShortcutsModal";
import { PromptTemplatesModal } from "./PromptTemplatesModal";
import InviteMemberModal from "../SettingsComponent/Members/InviteMemberModal";
import { CreateNewWorkspaceModal } from "@/components/modules/onboarding/workspace/CreateNewWorkspaceModal";
import SearchModal from "@/components/modules/dashboard/Search/SearchModal";
import { HelpCenterModal } from "@/components/modules/dashboard/HelpCenter/HelpCenterModal";
import { ContactSupportModal } from "@/components/modules/dashboard/ContactSupport/ContactSupportModal";

interface MobileSidebarProps {
  isOpen: boolean;
  onClose: () => void;
}

interface NavLink {
  icon: React.ReactNode;
  label: string;
  href: string;
  match: (pathname: string) => boolean;
}

const MAIN_LINKS: NavLink[] = [
  { icon: <HomeIcon />, label: "Home", href: "/", match: (p) => p === "/" },
  { icon: <Inbox />, label: "Mailbox", href: "/mail/inbox", match: (p) => p.startsWith("/mail") },
  // Phase 2: Inbox and Unmatched are hidden for now — to be re-enabled in phase 2
  // { icon: <NotificationBell />, label: "Inbox", href: "/inbox", match: (p) => p === "/inbox" },
  // { icon: <Email />, label: "Unmatched", href: "/unmatched", match: (p) => p === "/unmatched" },
  { icon: <CalendarNew />, label: "Calendar", href: "/calendar", match: (p) => p.startsWith("/calendar") },
  { icon: <Analytics />, label: "Analytics", href: "/analytics", match: (p) => p.startsWith("/analytics") },
];

const CORE_LINKS: NavLink[] = [
  { icon: <LeadChart />, label: "Leads", href: "/leads/list", match: (p) => p.startsWith("/leads") || p.startsWith("/lead/") },
  { icon: <User />, label: "Accounts", href: "/accounts/list", match: (p) => p.startsWith("/accounts") || p.startsWith("/account/") },
  { icon: <Deals />, label: "Deals", href: "/deals/grid", match: (p) => p.startsWith("/deals") || p.startsWith("/deal/") },
  { icon: <ListChecks />, label: "Tasks", href: "/tasks/grid", match: (p) => p.startsWith("/tasks") || p.startsWith("/task/") },
];

export const MobileSidebar = ({ isOpen, onClose }: MobileSidebarProps) => {
  const pathname = usePathname();
  const [isWorkspaceOpen, setIsWorkspaceOpen] = useState(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [isKeyboardShortcutsOpen, setIsKeyboardShortcutsOpen] = useState(false);
  const [isPromptTemplatesOpen, setIsPromptTemplatesOpen] = useState(false);
  const [isInviteMemberOpen, setIsInviteMemberOpen] = useState(false);
  const [isCreateWorkspaceOpen, setIsCreateWorkspaceOpen] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [isHelpCenterOpen, setIsHelpCenterOpen] = useState(false);
  const [isContactSupportOpen, setIsContactSupportOpen] = useState(false);

  const renderLink = ({ icon, label, href, match }: NavLink) => {
    const isActive = match(pathname);
    return (
      <Link
        key={href}
        href={href}
        onClick={onClose}
        className={cn(
          "flex items-center gap-3 px-4 py-3 rounded-lg transition-colors group",
          isActive
            ? "bg-[#f4f4f5] dark:bg-[#1c1c1b] text-foreground font-semibold"
            : "text-muted-foreground hover:bg-[#f4f4f5]/60 dark:hover:bg-[#1c1c1b]/60 hover:text-foreground"
        )}
      >
        <div
          className={cn(
            "shrink-0 w-5 h-5 flex items-center justify-center",
            isActive ? "text-foreground" : "text-muted-foreground group-hover:text-foreground"
          )}
        >
          {React.isValidElement<{ color?: string }>(icon)
            ? React.cloneElement(icon, { color: "currentColor" })
            : icon}
        </div>
        <span className="text-sm whitespace-nowrap">{label}</span>
      </Link>
    );
  };

  return (
    <div className={cn("lg:hidden", !isOpen && "pointer-events-none")} aria-hidden={!isOpen}>
      {/* Dropdowns / Dropups / Modals — same set as the desktop SidebarPresenter */}
      <WorkspaceDropdown
        isOpen={isWorkspaceOpen}
        onClose={() => setIsWorkspaceOpen(false)}
        onInviteClick={() => {
          setIsInviteMemberOpen(true);
          setIsWorkspaceOpen(false);
        }}
        onAddWorkspaceClick={() => {
          setIsCreateWorkspaceOpen(true);
          setIsWorkspaceOpen(false);
        }}
      />

      <SettingsDropup
        isOpen={isSettingsOpen}
        isSidebarOpen={true}
        onClose={() => setIsSettingsOpen(false)}
        onOpenShortcuts={() => setIsKeyboardShortcutsOpen(true)}
        onOpenPromptTemplates={() => setIsPromptTemplatesOpen(true)}
        onOpenHelpCenter={() => setIsHelpCenterOpen(true)}
        onOpenContactSupport={() => setIsContactSupportOpen(true)}
      />

      <KeyboardShortcutsModal
        isOpen={isKeyboardShortcutsOpen}
        onClose={() => setIsKeyboardShortcutsOpen(false)}
      />

      <PromptTemplatesModal
        isOpen={isPromptTemplatesOpen}
        onClose={() => setIsPromptTemplatesOpen(false)}
      />

      <InviteMemberModal
        isOpen={isInviteMemberOpen}
        onOpenChange={setIsInviteMemberOpen}
        workspaceId={getActiveWorkspaceId()}
        onSuccess={() => setIsInviteMemberOpen(false)}
      />

      <CreateNewWorkspaceModal
        controlledOpen={isCreateWorkspaceOpen}
        onOpenChange={(open) => setIsCreateWorkspaceOpen(open)}
      />

      <SearchModal isOpen={isSearchOpen} onClose={() => setIsSearchOpen(false)} />

      <HelpCenterModal
        isOpen={isHelpCenterOpen}
        onClose={() => setIsHelpCenterOpen(false)}
      />

      <ContactSupportModal
        isOpen={isContactSupportOpen}
        onClose={() => setIsContactSupportOpen(false)}
      />

      {/* Backdrop */}
      <div
        onClick={onClose}
        className={cn(
          "fixed inset-0 z-50 bg-black/40 backdrop-blur-sm transition-opacity duration-300",
          isOpen ? "opacity-100" : "opacity-0"
        )}
      />

      {/* Drawer */}
      <aside
        className={cn(
          "fixed inset-y-0 left-0 z-50 w-[280px] max-w-[85vw] flex flex-col bg-(--sidebar-bg) border-r shadow-2xl transition-transform duration-300 ease-in-out",
          isOpen ? "translate-x-0" : "-translate-x-full"
        )}
      >
        {/* Header / Workspace */}
        <div className="py-5 px-4 flex items-center gap-3 border-b border-border/50">
          <div
            onClick={() => setIsWorkspaceOpen((prev) => !prev)}
            className="flex items-center gap-3 cursor-pointer hover:bg-muted/50 dark:hover:bg-muted/10 p-1 -m-1 rounded-xl transition-colors min-w-0 flex-1"
          >
            <div className="shrink-0 relative w-10 h-10 rounded-xl overflow-hidden border bg-muted">
              <Image src="/assets/SquareProfile.png" alt="Workspace" fill className="object-cover" />
            </div>
            <div className="flex items-center gap-2 min-w-0">
              <span className="text-sm font-bold truncate">A Workspace</span>
              <ArrowDown className="w-4 h-4 text-muted-foreground shrink-0" />
            </div>
          </div>
          <button
            onClick={onClose}
            aria-label="Close menu"
            className="p-1.5 hover:bg-muted rounded-md transition-colors shrink-0"
          >
            <X className="w-5 h-5 text-muted-foreground" />
          </button>
        </div>

        {/* Nav */}
        <div className="flex-1 overflow-y-auto overflow-x-hidden py-4 px-2 scrollbar-none">
          <div className="space-y-1">
            {/* Search */}
            <button
              onClick={() => setIsSearchOpen(true)}
              className="w-full flex items-center gap-3 px-4 py-3 rounded-lg text-muted-foreground hover:bg-[#f4f4f5]/60 dark:hover:bg-[#1c1c1b]/60 hover:text-foreground transition-colors group"
            >
              <div className="shrink-0 w-5 h-5 flex items-center justify-center text-muted-foreground group-hover:text-foreground">
                <Search color="currentColor" />
              </div>
              <span className="text-sm whitespace-nowrap">Search</span>
            </button>

            {MAIN_LINKS.map(renderLink)}
            <Can perm="read:report:workspace">
              {renderLink({ icon: <PropertyFile />, label: "Reports", href: "/reports", match: (p) => p === "/reports" || p.startsWith("/report/") })}
            </Can>
          </div>

          <div className="mt-6">
            <h3 className="px-4 text-[10px] font-bold text-foreground uppercase tracking-widest mb-3">
              Core
            </h3>
            <div className="space-y-1">{CORE_LINKS.map(renderLink)}</div>
          </div>
        </div>

        {/* Footer */}
        <div className="px-2 py-4 border-t border-border/50 space-y-3">
          <button
            onClick={() => setIsInviteMemberOpen(true)}
            className="w-full flex items-center gap-3 px-4 py-3 rounded-lg cursor-pointer hover:bg-muted/50 transition-colors group"
          >
            <AddUser className="w-5 h-5 text-muted-foreground group-hover:text-foreground shrink-0" />
            <span className="text-sm font-medium text-muted-foreground group-hover:text-foreground">
              Invite Members
            </span>
          </button>

          {/* Utility icons row — mirrors the desktop sidebar footer */}
          <div className="flex items-center justify-between px-4">
            <div className="flex items-center gap-2">
              <button className="p-1.5 hover:bg-muted/50 rounded-md transition-colors group">
                <PropertyFile className="w-5 h-5 text-muted-foreground group-hover:text-foreground" />
              </button>
              <button
                onClick={() => setIsSettingsOpen((prev) => !prev)}
                className={cn(
                  "p-1.5 rounded-md transition-colors group",
                  pathname.startsWith("/settings")
                    ? "bg-[#f4f4f5] dark:bg-[#1c1c1b] text-foreground"
                    : "hover:bg-muted/50 text-muted-foreground hover:text-foreground"
                )}
              >
                <Settings
                  className={cn(
                    "w-5 h-5",
                    pathname.startsWith("/settings")
                      ? "text-foreground"
                      : "text-muted-foreground group-hover:text-foreground"
                  )}
                />
              </button>
              <Link
                href="/trash"
                onClick={onClose}
                className={cn(
                  "p-1.5 rounded-md transition-colors group flex items-center justify-center",
                  pathname.startsWith("/trash")
                    ? "bg-[#f4f4f5] dark:bg-[#1c1c1b] text-foreground"
                    : "hover:bg-muted/50 text-muted-foreground hover:text-foreground"
                )}
              >
                <Delete
                  className={cn(
                    "w-5 h-5",
                    pathname.startsWith("/trash")
                      ? "text-foreground"
                      : "text-muted-foreground group-hover:text-foreground"
                  )}
                />
              </Link>
            </div>
            <button className="p-1.5 hover:bg-muted/50 rounded-md transition-colors group">
              <QueryCircle className="w-5 h-5 text-muted-foreground group-hover:text-foreground" />
            </button>
          </div>
        </div>
      </aside>
    </div>
  );
};
