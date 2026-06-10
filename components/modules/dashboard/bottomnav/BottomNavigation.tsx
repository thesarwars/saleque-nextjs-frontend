"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import HomeIcon from "@/public/assets/saleque-icons/HomeIcon";
import Settings from "@/public/assets/saleque-icons/Settings";
import NotificationBell from "@/public/assets/saleque-icons/NotificationBell";
import Alarm from "@/public/assets/saleque-icons/Alarm";
import Upgrade from "@/public/assets/saleque-icons/Upgrade";
import Gift from "@/public/assets/saleque-icons/Gift";
import Logout from "@/public/assets/saleque-icons/Logout";

interface NavTabProps {
  href: string;
  label: string;
  icon: React.ReactNode;
  isActive: boolean;
  badge?: boolean;
}

const NavTab = ({ href, label, icon, isActive, badge }: NavTabProps) => (
  <Link
    href={href}
    className={cn(
      "relative flex flex-col items-center justify-center gap-1 flex-1 h-full transition-colors",
      isActive ? "text-foreground" : "text-muted-foreground hover:text-foreground"
    )}
  >
    <div className="relative w-6 h-6 flex items-center justify-center">
      {icon}
      {badge && (
        <span className="absolute top-0 right-0 w-2 h-2 rounded-full bg-[#576BFF] ring-1 ring-white dark:ring-[#040404]" />
      )}
    </div>
    <span className="text-[10px] font-medium">{label}</span>
  </Link>
);

export const BottomNavigation = () => {
  const pathname = usePathname();
  const [isProfileOpen, setIsProfileOpen] = useState(false);

  const isHome = pathname === "/";
  const isSettings = pathname.startsWith("/settings");
  const isNotifications = pathname.startsWith("/notifications");
  const isReminder = pathname.startsWith("/reminder");

  return (
    <>
      {/* Profile dropup */}
      {isProfileOpen && (
        <>
          <div className="lg:hidden fixed inset-0 z-50" onClick={() => setIsProfileOpen(false)} />
          <div className="lg:hidden fixed bottom-20 left-3 w-64 bg-white dark:bg-[#040404] border rounded-xl shadow-2xl z-50 overflow-hidden animate-in fade-in slide-in-from-bottom-2 duration-200">
            {/* Header */}
            <div className="p-4 flex items-center gap-3 bg-muted/30">
              <div className="relative w-11 h-11 rounded-full overflow-hidden border-2 border-primary/20">
                <Image src="/assets/RoundProfile.png" alt="Profile" fill className="object-cover" />
              </div>
              <div className="flex flex-col gap-0.5 min-w-0">
                <span className="font-semibold text-sm truncate">elegantitltd</span>
                <span className="text-xs text-muted-foreground italic truncate">
                  elegantitltd@gmail.com
                </span>
              </div>
            </div>

            <div className="p-2 space-y-0.5">
              <button className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg hover:bg-muted dark:hover:bg-[#111111] transition-colors group">
                <Upgrade className="w-5 h-5" />
                <span className="text-sm font-semibold bg-gradient-to-r from-[#FF5E15] via-[#F42AA4] to-[#576BFF] bg-clip-text text-transparent">
                  Upgrade
                </span>
              </button>

              <Link
                href="/refer"
                onClick={() => setIsProfileOpen(false)}
                className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg hover:bg-muted dark:hover:bg-[#111111] transition-colors group"
              >
                <Gift className="w-5 h-5 text-muted-foreground group-hover:text-foreground" />
                <span className="text-sm text-muted-foreground group-hover:text-foreground">
                  Refer and Earn
                </span>
              </Link>

              <Link
                href="/settings/profile"
                onClick={() => setIsProfileOpen(false)}
                className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg hover:bg-muted dark:hover:bg-[#111111] transition-colors group"
              >
                <Settings className="w-5 h-5 text-muted-foreground group-hover:text-foreground" />
                <span className="text-sm text-muted-foreground group-hover:text-foreground">
                  Settings
                </span>
              </Link>

              <hr className="my-2 border-muted" />

              <button className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg hover:bg-muted dark:hover:bg-[#111111] transition-colors group">
                <Logout className="w-5 h-5 text-muted-foreground group-hover:text-foreground" />
                <span className="text-sm text-muted-foreground group-hover:text-foreground">
                  Logout
                </span>
              </button>
            </div>
          </div>
        </>
      )}

      <nav className="lg:hidden fixed bottom-0 inset-x-0 h-16 bg-(--topbar-bg) border-t z-40 flex items-stretch px-1 transition-colors">
        {/* Profile dropup trigger */}
        <button
          onClick={() => setIsProfileOpen((prev) => !prev)}
          className={cn(
            "flex flex-col items-center justify-center gap-1 flex-1 h-full transition-colors",
            isProfileOpen ? "text-foreground" : "text-muted-foreground hover:text-foreground"
          )}
        >
          <span
            className={cn(
              "relative w-6 h-6 rounded-full overflow-hidden border-2 transition-all",
              isProfileOpen ? "border-primary" : "border-transparent"
            )}
          >
            <Image src="/assets/RoundProfile.png" alt="Profile" fill className="object-cover" />
          </span>
          <span className="text-[10px] font-medium">Profile</span>
        </button>

        <NavTab
          href="/settings/profile"
          label="Settings"
          isActive={isSettings}
          icon={<Settings className={cn("w-6 h-6", isSettings ? "text-foreground" : "text-muted-foreground")} />}
        />

        <NavTab
          href="/"
          label="Home"
          isActive={isHome}
          icon={<HomeIcon color="currentColor" />}
        />

        <NavTab
          href="/notifications"
          label="Alerts"
          isActive={isNotifications}
          badge
          icon={<NotificationBell className={cn("w-6 h-6", isNotifications ? "text-foreground" : "text-muted-foreground")} />}
        />

        <NavTab
          href="/reminder"
          label="Reminder"
          isActive={isReminder}
          icon={<Alarm className={cn("w-6 h-6", isReminder ? "text-foreground" : "text-muted-foreground")} />}
        />
      </nav>
    </>
  );
};
