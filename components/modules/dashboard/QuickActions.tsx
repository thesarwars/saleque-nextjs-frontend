"use client";

import React from "react";
import TwoUserSVGComponent from "@/public/assets/saleque-icons/TwoUser";
import DollarSVGComponent from "@/public/assets/saleque-icons/Dollar";
import CallSVGComponent from "@/public/assets/saleque-icons/Call";
import EmailSVGComponent from "@/public/assets/saleque-icons/Email";
import {
  Carousel,
  CarouselContent,
  CarouselItem,
} from "@/components/ui/carousel";
import { Plus } from "lucide-react";

interface QuickAction {
  id: string;
  icon: React.ReactNode;
  title: string;
  description: string;
  actionLabel: string;
}

const QUICK_ACTIONS: QuickAction[] = [
  {
    id: "1",
    icon: <TwoUserSVGComponent color="#9ca3af" width={22} height={22} />,
    title: "Add New Lead",
    description: "Capture a new prospect",
    actionLabel: "Create Lead",
  },
  {
    id: "2",
    icon: <DollarSVGComponent color="#9ca3af" width={22} height={22} />,
    title: "Create Deal",
    description: "Start tracking a new opportunity",
    actionLabel: "Create Deal",
  },
  {
    id: "3",
    icon: <CallSVGComponent color="#9ca3af" width={22} height={22} />,
    title: "Schedule Call",
    description: "Book a meeting with a prospect",
    actionLabel: "Schedule Call",
  },
  {
    id: "4",
    icon: <EmailSVGComponent color="#9ca3af" width={22} height={22} />,
    title: "Send Email",
    description: "Quick outreach to a contact",
    actionLabel: "Campaign",
  },
  {
    id: "5",
    icon: <CallSVGComponent color="#9ca3af" width={22} height={22} />,
    title: "Log Activity",
    description: "Record a call, note or meeting",
    actionLabel: "Log Now",
  },
  {
    id: "6",
    icon: <TwoUserSVGComponent color="#9ca3af" width={22} height={22} />,
    title: "Add Task",
    description: "Create a follow-up task for your team",
    actionLabel: "Add Task",
  },
  {
    id: "7",
    icon: <DollarSVGComponent color="#9ca3af" width={22} height={22} />,
    title: "New Company",
    description: "Add a new company to your CRM",
    actionLabel: "Add Company",
  },
  {
    id: "8",
    icon: <EmailSVGComponent color="#9ca3af" width={22} height={22} />,
    title: "View Reports",
    description: "Check your latest sales performance",
    actionLabel: "View Reports",
  },
];

export const QuickActions: React.FC = () => {
  return (
    <div className="w-full">
      <h2 className="text-foreground font-semibold text-base mb-3">Quick Actions</h2>
      <div className="relative">
        <Carousel
          opts={{ align: "start", dragFree: true }}
          className="w-full"
        >
          <CarouselContent className="-ml-3">
            {QUICK_ACTIONS.map((action) => (
              <CarouselItem key={action.id} className="pl-3 basis-[225px]">
                <div className="rounded-xl p-4 h-full bg-muted/30 border border-border/60 dark:border-border/40 hover:bg-muted/50 dark:hover:bg-muted/50 hover:brightness-95 dark:hover:brightness-110 transition-all duration-200 flex flex-col justify-between gap-4">
                  {/* Top: Icon + Text */}
                  <div className="flex items-start gap-3">
                    <div className="w-9 h-9 rounded-lg bg-muted/60 flex items-center justify-center shrink-0">
                      {action.icon}
                    </div>
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-foreground leading-tight">
                        {action.title}
                      </p>
                      <p className="text-xs text-muted-foreground mt-0.5 leading-relaxed">
                        {action.description}
                      </p>
                    </div>
                  </div>

                  {/* Bottom: Action Button */}
                  <button className="flex items-center gap-1.5 text-xs font-medium text-blue-500 hover:text-blue-400 transition-colors group">
                    {/* <span className="flex items-center justify-center w-4 h-4 rounded-full border border-blue-500 group-hover:border-blue-400 text-[10px] leading-none font-bold">
                      +
                    </span> */}
                    <Plus className="w-4 h-4 text-blue-500" />
                    {action.actionLabel}
                  </button>
                </div>
              </CarouselItem>
            ))}
          </CarouselContent>
        </Carousel>
        {/* Right-side fade to hint more cards */}
        <div
          className="absolute right-0 top-0 bottom-0 w-16 pointer-events-none"
          style={{
            background: "linear-gradient(to right, transparent, var(--bg-fade, white))",
          }}
        />
        <style>{`
          :root { --bg-fade: #ffffff; }
          .dark { --bg-fade: #0a0a0a; }
        `}</style>
      </div>
    </div>
  );
};
