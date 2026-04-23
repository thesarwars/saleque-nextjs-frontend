"use client";

import React from "react";
import { cn } from "@/lib/utils";
import {
  Carousel,
  CarouselContent,
  CarouselItem,
} from "@/components/ui/carousel";

interface InsightCard {
  id: string;
  title: string;
  description: string;
  icon: React.ReactNode;
  bgColor: string;
  lightBgColor: string;
  titleColor: string;
  descColor: string;
}

const CheckCircleIcon = ({ color }: { color: string }) => (
  <svg width={20} height={20} viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path
      d="M12 22C17.5228 22 22 17.5228 22 12C22 6.47715 17.5228 2 12 2C6.47715 2 2 6.47715 2 12C2 17.5228 6.47715 22 12 22Z"
      stroke={color}
      strokeWidth={1.5}
    />
    <path
      d="M8 12L10.5 14.5L16 9"
      stroke={color}
      strokeWidth={1.5}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

const TrendUpIcon = ({ color }: { color: string }) => (
  <svg width={20} height={20} viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path
      d="M2 17L8.5 10.5L12.5 14.5L19 7"
      stroke={color}
      strokeWidth={1.5}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M15 7H19V11"
      stroke={color}
      strokeWidth={1.5}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

const CalendarIcon = ({ color }: { color: string }) => (
  <svg width={20} height={20} viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
    <rect x={3} y={4} width={18} height={18} rx={2} stroke={color} strokeWidth={1.5} />
    <path d="M8 2V6M16 2V6M3 9H21" stroke={color} strokeWidth={1.5} strokeLinecap="round" />
  </svg>
);

const AI_INSIGHTS: InsightCard[] = [
  {
    id: "1",
    title: "High-Priority Follow-up",
    description: "3 warm leads haven't been contacted in 5+ days",
    icon: <CheckCircleIcon color="#2563eb" />,
    bgColor: "#070c1c",
    lightBgColor: "#eff6ff",
    titleColor: "text-blue-600",
    descColor: "text-blue-500",
  },
  {
    id: "2",
    title: "Pipeline Health",
    description: "3 warm leads haven't been contacted in 5+ days",
    icon: <TrendUpIcon color="#16a34a" />,
    bgColor: "#07180d",
    lightBgColor: "#f0fdf4",
    titleColor: "text-green-500",
    descColor: "text-green-400",
  },
  {
    id: "3",
    title: "Meeting Prep",
    description: "2 demos scheduled for tomorrow need preparation",
    icon: <CalendarIcon color="#ca8a04" />,
    bgColor: "#1c1909",
    lightBgColor: "#fefce8",
    titleColor: "text-yellow-500",
    descColor: "text-yellow-400",
  },
  {
    id: "4",
    title: "High-Priority Follow-up",
    description: "3 warm leads haven't been contacted in 5+ days",
    icon: <CheckCircleIcon color="#2563eb" />,
    bgColor: "#070c1c",
    lightBgColor: "#eff6ff",
    titleColor: "text-blue-600",
    descColor: "text-blue-500",
  },
  {
    id: "5",
    title: "Conversion Rate",
    description: "Your lead-to-deal rate dropped 8% this week",
    icon: <TrendUpIcon color="#ca8a04" />,
    bgColor: "#1c1909",
    lightBgColor: "#fefce8",
    titleColor: "text-yellow-500",
    descColor: "text-yellow-400",
  },
  {
    id: "6",
    title: "Open Deals",
    description: "12 deals have had no activity in over a week",
    icon: <CalendarIcon color="#16a34a" />,
    bgColor: "#07180d",
    lightBgColor: "#f0fdf4",
    titleColor: "text-green-500",
    descColor: "text-green-400",
  },
  {
    id: "7",
    title: "Revenue Goal",
    description: "You're 73% toward this month's revenue target",
    icon: <TrendUpIcon color="#2563eb" />,
    bgColor: "#070c1c",
    lightBgColor: "#eff6ff",
    titleColor: "text-blue-600",
    descColor: "text-blue-500",
  },
  {
    id: "8",
    title: "Deal Risk",
    description: "5 high-value deals are at risk of going cold",
    icon: <CheckCircleIcon color="#ca8a04" />,
    bgColor: "#1c1909",
    lightBgColor: "#fefce8",
    titleColor: "text-yellow-500",
    descColor: "text-yellow-400",
  },
];

export const AIInsights: React.FC = () => {
  return (
    <div className="w-full">
      <h2 className="text-foreground font-semibold text-base mb-3">AI Insights</h2>
      <div className="relative">
        <Carousel
          opts={{ align: "start", dragFree: true }}
          className="w-full"
        >
          <CarouselContent className="-ml-3">
            {AI_INSIGHTS.map((card) => (
              <CarouselItem key={card.id} className="pl-3 basis-[225px]">
                <div
                  className={cn(
                    "rounded-xl p-3 h-full transition-all duration-200 hover:brightness-95 dark:hover:brightness-110 border",
                    "border-black/5 dark:border-[#ffffff10]"
                  )}
                  style={{ 
                    backgroundColor: `var(--card-bg-${card.id})`,
                  } as React.CSSProperties}
                >
                  <style>{`
                    :root { --card-bg-${card.id}: ${card.lightBgColor}; }
                    .dark { --card-bg-${card.id}: ${card.bgColor}; }
                  `}</style>
                  <div className="flex items-start gap-2">
                    <span className="flex-shrink-0 mt-0.5">{card.icon}</span>
                    <div className="min-w-0">
                      <p className={`text-sm font-semibold leading-tight ${card.titleColor}`}>
                        {card.title}
                      </p>
                      <p className={`text-xs leading-relaxed mt-1 ${card.descColor}`}>
                        {card.description}
                      </p>
                    </div>
                  </div>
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
