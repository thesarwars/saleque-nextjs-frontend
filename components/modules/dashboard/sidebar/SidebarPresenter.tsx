/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import React, { useState, useEffect } from "react";
import Image from "next/image";
import Link from "next/link";
import { cn } from "@/lib/utils";
import { listOrganizations } from "@/lib/workspace/api";
import { getActiveWorkspaceId } from "@/lib/auth/userProfile";
import { MenuItem } from "@/components/shared/MenuItem";
import { Can } from "@/components/shared/Can";
import ToggleColSpan from "@/public/assets/saleque-icons/ToggleColSpan";
import ArrowDown from "@/public/assets/saleque-icons/ArrowDown";
import Search from "@/public/assets/saleque-icons/Search";
import Inbox from "@/public/assets/saleque-icons/Inbox";
import Email from "@/public/assets/saleque-icons/Email";
import NotificationBell from "@/public/assets/saleque-icons/NotificationBell";
import CalendarNew from "@/public/assets/saleque-icons/CalendarNew";
import Analytics from "@/public/assets/saleque-icons/Analytics";
import Sparkle from "@/public/assets/saleque-icons/Sparkle";
import LeadChart from "@/public/assets/saleque-icons/LeadChart";
import User from "@/public/assets/saleque-icons/User";
import Deals from "@/public/assets/saleque-icons/Deals";
import ListChecks from "@/public/assets/saleque-icons/ListChecks";
import HomeIcon from "@/public/assets/saleque-icons/HomeIcon";
import AddUser from "@/public/assets/saleque-icons/AddUser";
import Settings from "@/public/assets/saleque-icons/Settings";
import PropertyFile from "@/public/assets/saleque-icons/PropertyFile";
import QueryCircle from "@/public/assets/saleque-icons/QueryCircle";
import Delete from "@/public/assets/saleque-icons/Delete";
import { usePathname } from "next/navigation";
import { getGetStartedState } from "@/lib/get-started/api";
import { WorkspaceDropdown } from "./WorkspaceDropdown";
import { SettingsDropup } from "./SettingsDropup";
import { KeyboardShortcutsModal } from "./KeyboardShortcutsModal";
import { PromptTemplatesModal } from "./PromptTemplatesModal";
import InviteMemberModal from "../SettingsComponent/Members/InviteMemberModal";
import { CreateNewWorkspaceModal } from "@/components/modules/onboarding/workspace/CreateNewWorkspaceModal";
import SearchModal from "@/components/modules/dashboard/Search/SearchModal";
import { HelpCenterModal } from "@/components/modules/dashboard/HelpCenter/HelpCenterModal";
import { ContactSupportModal } from "@/components/modules/dashboard/ContactSupport/ContactSupportModal";

interface SidebarPresenterProps {
  isOpen: boolean;
  onToggle: () => void;
}

export const SidebarPresenter = ({ isOpen, onToggle }: SidebarPresenterProps) => {
  const pathname = usePathname();
  const [isWorkspaceOpen, setIsWorkspaceOpen] = useState(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [isKeyboardShortcutsOpen, setIsKeyboardShortcutsOpen] = useState(false);
  const [isPromptTemplatesOpen, setIsPromptTemplatesOpen] = useState(false);
  const [isInviteMemberOpen, setIsInviteMemberOpen] = useState(false);
  const [isCreateWorkspaceOpen, setIsCreateWorkspaceOpen] = useState(false);
  const [activeWorkspaceName, setActiveWorkspaceName] = useState<string>("");
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [isHelpCenterOpen, setIsHelpCenterOpen] = useState(false);
  const [isContactSupportOpen, setIsContactSupportOpen] = useState(false);
  const [getStartedBadge, setGetStartedBadge] = useState<string | undefined>(undefined);

  const loadActiveWorkspaceName = () => {
    const activeId = typeof window !== "undefined"
      ? localStorage.getItem("saleque_active_workspace_id")
      : null;
    listOrganizations()
      .then((orgs) => {
        const all = orgs.flatMap((o) => o.workspaces);
        const ws = (activeId ? all.find((w) => w.id === activeId) : null) ?? all[0];
        if (ws) setActiveWorkspaceName(ws.name);
      })
      .catch(() => {});
  };

  useEffect(() => {
    loadActiveWorkspaceName();
    const handler = () => loadActiveWorkspaceName();
    window.addEventListener("workspace-switched", handler);
    return () => window.removeEventListener("workspace-switched", handler);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const refreshGetStarted = () => {
    getGetStartedState()
      .then((s) => {
        setGetStartedBadge(s.completedCount < s.total ? `${s.completedCount}/${s.total}` : undefined);
      })
      .catch(() => {});
  };

  useEffect(() => {
    refreshGetStarted();
    const handler = () => refreshGetStarted();
    window.addEventListener("workspace-switched", handler);
    window.addEventListener("get-started-refresh", handler);
    return () => {
      window.removeEventListener("workspace-switched", handler);
      window.removeEventListener("get-started-refresh", handler);
    };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Ctrl+K / Cmd+K opens search modal
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === "k") {
        e.preventDefault();
        setIsSearchOpen((prev) => !prev);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  return (
    <aside
      className={cn(
        "h-screen hidden lg:flex flex-col bg-(--sidebar-bg) border-r transition-all duration-300 ease-in-out sticky top-0 z-40",
        "w-[80px] xl:w-[260px]",
        !isOpen && "xl:w-[80px]"
      )}
    >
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
        isSidebarOpen={isOpen}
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

      {/* Header / Workspace Section */}
      <div className={cn("py-6 flex items-center gap-3 relative justify-center px-0 xl:justify-start xl:px-4", !isOpen && "xl:justify-center xl:px-0")}>
        {/* Profile Image and Text - Clickable Area */}
        <div 
          onClick={() => setIsWorkspaceOpen(true)}
          className={cn(
            "flex items-center gap-3 cursor-pointer hover:bg-muted/50 dark:hover:bg-muted/10 p-1 rounded-xl transition-colors min-w-0",
            "justify-center xl:justify-start",
            !isOpen && "justify-center p-0"
          )}
        >
          {/* Profile Image */}
          <div className="shrink-0 relative w-10 h-10 rounded-xl overflow-hidden border bg-muted flex items-center justify-center">
               <Image src="/assets/SquareProfile.png" alt="Workspace" fill className="object-cover" />
          </div>

          {/* Text and Arrow - Only visible when open and on xl+ screens */}
          {isOpen && (
            <div className="hidden xl:flex items-center gap-2 overflow-hidden animate-in fade-in slide-in-from-left-2 duration-300">
              <span className="text-sm font-bold whitespace-nowrap overflow-hidden text-ellipsis">
                {activeWorkspaceName ? `${activeWorkspaceName}'s Workspace` : "Loading…"}
              </span>
              <ArrowDown className="w-4 h-4 text-muted-foreground shrink-0" />
            </div>
          )}
        </div>

        {/* Sidebar Toggle Button - Hide on lg screen */}
        {isOpen && (
          <button 
            onClick={(e) => {
              e.stopPropagation();
              onToggle();
            }} 
            className="hidden xl:flex p-1.5 hover:bg-muted rounded-md transition-colors shrink-0 ml-auto"
          >
            <ToggleColSpan className="w-5 h-5 text-muted-foreground" />
          </button>
        )}

        {/* Toggle Button for Collapsed Mode - Sitting on the border per user request */}
        {!isOpen && (
           <button 
           onClick={onToggle} 
           className="hidden xl:block absolute -right-3 top-8 p-1.5 bg-background border rounded-full shadow-sm hover:bg-muted transition-colors z-50"
         >
           <ToggleColSpan className="w-4 h-4 text-muted-foreground rotate-180" />
         </button>
        )}
      </div>

      <div className="flex-1 overflow-y-auto overflow-x-hidden py-2 scrollbar-none">
        {/* Main Section */}
        <div className="space-y-1">
          <button
            onClick={() => setIsSearchOpen(true)}
            className={cn(
              "flex items-center transition-all duration-200 group relative mx-3 rounded-lg py-2.5 w-[calc(100%-24px)]",
              "justify-center xl:justify-start xl:pl-5 xl:gap-3",
              !isOpen && "xl:justify-center xl:pl-0",
              "text-muted-foreground hover:bg-[#f4f4f5]/60 dark:hover:bg-[#1c1c1b]/60 hover:text-foreground cursor-pointer"
            )}
          >
            <div className="shrink-0 w-5 h-5 flex items-center justify-center text-muted-foreground group-hover:text-foreground">
              <Search color="currentColor" />
            </div>
            {isOpen && (
              <span className="hidden xl:flex flex-1 items-center justify-between text-sm whitespace-nowrap animate-in fade-in duration-500">
                Search
                {/* <kbd className="text-[10px] text-muted-foreground bg-muted dark:bg-white/5 border border-border/60 px-1.5 py-0.5 rounded font-mono mr-1">
                  ⌘K
                </kbd> */}
              </span>
            )}
            {(!isOpen || true) && (
              <div className={cn("absolute left-full ml-4 px-2 py-1 bg-popover text-popover-foreground text-xs rounded opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none z-50 whitespace-nowrap border shadow-md", isOpen && "xl:hidden")}>
                Search <span className="ml-1 text-muted-foreground">⌘K</span>
              </div>
            )}
          </button>
          <MenuItem icon={<HomeIcon />} label="Home" href="/" isOpen={isOpen} isActive={pathname === "/"} />
          <MenuItem icon={<Inbox />} label="Mailbox" href="/mail/inbox" isOpen={isOpen} isActive={pathname.startsWith("/mail") && pathname !== "/mail/unmatched"} />
          <MenuItem icon={<NotificationBell />} label="Inbox" href="/inbox" isOpen={isOpen} isActive={pathname === "/inbox"} />
          <MenuItem icon={<Email />} label="Unmatched" href="/mail/unmatched" isOpen={isOpen} isActive={pathname === "/mail/unmatched"} />
          <MenuItem icon={<CalendarNew />} label="Calendar" href="/calendar" isOpen={isOpen} isActive={pathname.startsWith("/calendar")} />
          <Can perm="read:analytics:org">
            <MenuItem icon={<Analytics />} label="Analytics" href="/analytics" isOpen={isOpen} isActive={pathname.startsWith("/analytics")} />
          </Can>
          <Can perm="read:report:workspace">
            <MenuItem icon={<PropertyFile />} label="Reports" href="/reports" isOpen={isOpen} isActive={pathname === "/reports" || pathname.startsWith("/report/")} />
          </Can>
          <MenuItem icon={<Sparkle />} label="Get Started" href="/get-started" isOpen={isOpen} isActive={pathname.startsWith("/get-started")} badge={getStartedBadge} />
        </div>

        {/* Core Section */}
        <div className="mt-6">
          {isOpen ? (
            <h3 className="hidden xl:block px-6 text-[10px] font-bold text-foreground uppercase tracking-widest mb-3">
              Core
            </h3>
          ) : (
            <div className="mx-4 h-px bg-border/50 mb-4 xl:block" /> // Figma style Divider when closed
          )}
          <div className="space-y-1">
            <MenuItem icon={<LeadChart />} label="Leads" href="/leads/list" isOpen={isOpen} isActive={pathname.startsWith("/leads") || pathname.startsWith("/lead/")} />
            <MenuItem icon={<User />} label="Accounts" href="/accounts/list" isOpen={isOpen} isActive={pathname.startsWith("/accounts") || pathname.startsWith("/account/")} />
            <MenuItem icon={<Deals />} label="Deals" href="/deals/grid" isOpen={isOpen} isActive={pathname.startsWith("/deals") || pathname.startsWith("/deal/")} />
            <MenuItem icon={<ListChecks />} label="Tasks" href="/tasks/grid" isOpen={isOpen} isActive={pathname.startsWith("/tasks") || pathname.startsWith("/task/")} />
          </div>
        </div>

        {/* Haven Section */}
        {/* <div className="mt-6">
          {isOpen ? (
            <h3 className="hidden xl:block px-6 text-[10px] font-bold text-foreground uppercase tracking-widest mb-3">
              Haven
            </h3>
          ) : (
            <div className="mx-4 h-px bg-border/50 mb-4 xl:block" /> // Figma style Divider when closed
          )}
          <div className="space-y-1">
            <MenuItem icon={<Plus />} label="Add New" href="/add-new" isOpen={isOpen} isActive={pathname.startsWith("/add-new")} />
          </div>
        </div> */}
      </div>

      {/* Footer Section */}
      <div className="mt-auto px-4 py-4 space-y-4 border-t border-border/50">
        <div 
          onClick={() => setIsInviteMemberOpen(true)}
          className={cn(
            "flex items-center gap-3 px-2 py-2 rounded-lg cursor-pointer hover:bg-muted/50 transition-colors group justify-center xl:justify-start xl:px-2",
            !isOpen && "xl:justify-center xl:px-0"
          )}
        >
          <AddUser className="w-5 h-5 text-muted-foreground group-hover:text-foreground transition-all shrink-0 group-hover:scale-105" />
          {isOpen && (
             <span className="hidden xl:inline text-sm font-medium text-muted-foreground group-hover:text-foreground transition-all whitespace-nowrap overflow-hidden">
               Invite Members
             </span>
          )}
        </div>

        <div className={cn("flex flex-col gap-6 items-center px-2 transition-all duration-300", !isOpen ? "px-0" : "xl:flex-row xl:gap-4 xl:px-2")}>
          <div className={cn("flex flex-col gap-6 items-center transition-all duration-300", !isOpen ? "" : "xl:flex-row xl:gap-4")}>
           
            <button className="p-1 hover:bg-muted/50 rounded-md transition-colors group">
              <PropertyFile className="w-5 h-5 text-muted-foreground group-hover:text-foreground" />
            </button>
              <button 
              onClick={() => setIsSettingsOpen(true)}
              className={cn(
                "p-1.5 rounded-md transition-colors group relative",
                pathname.startsWith("/settings") 
                  ? "bg-[#f4f4f5] dark:bg-[#1c1c1b] text-foreground font-semibold shadow-sm" 
                  : "hover:bg-muted/50 text-muted-foreground hover:text-foreground"
              )}
            >
              <Settings className={cn("w-5 h-5", pathname.startsWith("/settings") ? "text-foreground" : "text-muted-foreground group-hover:text-foreground")} />
            </button>
            <Link
              href="/trash"
              className={cn(
                "p-1.5 rounded-md transition-colors group flex items-center justify-center",
                pathname.startsWith("/trash")
                  ? "bg-[#f4f4f5] dark:bg-[#1c1c1b] text-foreground"
                  : "hover:bg-muted/50 text-muted-foreground hover:text-foreground"
              )}
            >
              <Delete className={cn("w-5 h-5", pathname.startsWith("/trash") ? "text-foreground" : "text-muted-foreground group-hover:text-foreground")} />
            </Link>
          </div>
          <div className={cn("ml-auto xl:ml-auto", !isOpen ? "ml-0" : "lg:ml-0 xl:ml-auto")}>
            <button className="p-1 hover:bg-muted/50 rounded-md transition-colors group">
              <QueryCircle className="w-5 h-5 text-muted-foreground group-hover:text-foreground" />
            </button>
          </div>
        </div>
      </div>
    </aside>
  );
};