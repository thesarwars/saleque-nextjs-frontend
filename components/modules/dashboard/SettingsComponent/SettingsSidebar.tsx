"use client";

// Spec wanted MDX /legal/*; per LOCKED DECISION Q6 we keep existing TSX /terms + /privacy
// and provide /legal/* redirects. No @next/mdx.

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";

// Icons
import User from "@/public/assets/saleque-icons/User";
import ClockNew from "@/public/assets/saleque-icons/ClockNew";
import Email from "@/public/assets/saleque-icons/Email";
import Settings from "@/public/assets/saleque-icons/Settings";
import ThreeUsers from "@/public/assets/saleque-icons/ThreeUsers";
import Pipelines from "@/public/assets/saleque-icons/Pipelines";
import FilePlus from "@/public/assets/saleque-icons/FilePlus";
import CircleDollarNew from "@/public/assets/saleque-icons/CircleDollarNew";
import Integrations from "@/public/assets/saleque-icons/Integrations";
import Lock from "@/public/assets/saleque-icons/Lock";

const SETTINGS_MENU = [
  {
    category: "Account",
    items: [
      { name: "Profile", href: "/settings/profile", icon: User },
      { name: "Reminder", href: "/settings/reminder", icon: ClockNew },
      { name: "Email Account", href: "/settings/email-accounts", icon: Email },
    ],
  },
  {
    category: "Workspace",
    items: [
      { name: "General", href: "/settings/general", icon: Settings },
      { name: "Members", href: "/settings/members", icon: ThreeUsers },
      { name: "Pipelines", href: "/settings/pipelines", icon: Pipelines },
      { name: "Custom Fields", href: "/settings/custom-fields", icon: FilePlus },
      { name: "Billing & Plans", href: "/settings/billing", icon: CircleDollarNew },
      { name: "Integrations", href: "/settings/integrations", icon: Integrations },
      { name: "Audit Log", href: "/settings/audit-log", icon: Lock },
    ],
  },
];

const SettingsSidebar = ({ className }: { className?: string }) => {
  const pathname = usePathname();

  return (
    <aside
      className={cn(
        "w-full lg:w-64 px-2 py-4 rounded-md flex flex-col gap-8 lg:pr-6 lg:border-r border-border/50 dark:border-white/5 bg-[#f9fafb] dark:bg-[#10100f]",
        className
      )}
    >
      {SETTINGS_MENU.map((group) => (
        <div key={group.category} className="flex flex-col gap-2">
          <h4 className="text-[12px] font-bold text-muted-foreground dark:text-white uppercase tracking-widest px-4 mb-2">
            {group.category}
          </h4>
          <div className="flex flex-col gap-1">
            {group.items.map((item) => {
              const isActive = pathname === item.href;
              const Icon = item.icon;

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={cn(
                    "flex items-center gap-3 px-4 py-2.5 rounded-xl transition-all duration-300 group",
                    isActive
                      ? "bg-white dark:bg-[#111111] text-foreground dark:text-white shadow-sm border border-border/50 dark:border-white/10"
                      : "text-muted-foreground hover:text-foreground dark:hover:text-white hover:bg-white/5"
                  )}
                >
                  <Icon
                    width={18} height={18}
                    color="currentColor"
                    className={cn(isActive ? "text-blue-500 dark:text-white" : "opacity-40 group-hover:opacity-100 transition-opacity")}
                  />
                  <span className="text-sm font-medium tracking-tight">
                    {item.name}
                  </span>
                </Link>
              );
            })}
          </div>
        </div>
      ))}

      {/* Legal links — kept in sidebar footer for quick access from settings */}
      <div className="mt-auto pt-4 border-t border-border/40 dark:border-white/5 flex flex-col gap-0.5 px-2">
        <Link
          href="/terms"
          className="flex items-center px-2 py-1.5 rounded-lg text-[11px] text-muted-foreground hover:text-foreground dark:hover:text-white transition-colors hover:bg-white/5"
        >
          Terms of Service
        </Link>
        <Link
          href="/privacy"
          className="flex items-center px-2 py-1.5 rounded-lg text-[11px] text-muted-foreground hover:text-foreground dark:hover:text-white transition-colors hover:bg-white/5"
        >
          Privacy Policy
        </Link>
      </div>
    </aside>
  );
};

export default SettingsSidebar;
