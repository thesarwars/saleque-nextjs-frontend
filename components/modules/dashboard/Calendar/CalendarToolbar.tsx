"use client";

import React from "react";
import { ToolbarProps, View } from "react-big-calendar";
import {
  ChevronLeft,
  ChevronRight,
  Calendar as CalendarIcon,
  LayoutGrid,
  List,
  Clock,
} from "lucide-react";
import { CalendarEvent } from "./calendarMockData";

const VIEW_OPTIONS: { id: View; label: string; icon: React.ElementType }[] = [
  { id: "month", label: "Month", icon: LayoutGrid },
  { id: "week", label: "Week", icon: List },
  { id: "day", label: "Day", icon: Clock },
  { id: "agenda", label: "Agenda", icon: List },
];

const CalendarToolbar = (props: ToolbarProps<CalendarEvent>) => {
  const { label, onNavigate, onView, view: currentView } = props;

  return (
    <div className="flex flex-col gap-2 mb-4 sm:mb-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 sm:gap-4 p-3 sm:p-4 bg-white dark:bg-[#111111] rounded-xl shadow-sm border border-border/60 dark:border-border/40 relative">
        {/* Left: Icon + Label + Nav */}
        <div className="flex items-center justify-between md:justify-start gap-2 sm:gap-4">
          <div className="flex items-center gap-2 sm:gap-4">
            <div className="bg-blue-50 dark:bg-blue-500/10 p-1.5 sm:p-2 rounded-lg text-blue-600 dark:text-blue-400">
              <CalendarIcon size={20} className="sm:w-6 sm:h-6" />
            </div>
            <h2 className="text-lg sm:text-xl font-bold text-foreground truncate max-w-[150px] sm:max-w-none">
              {label}
            </h2>
          </div>

          {/* Navigation Buttons */}
          <div className="flex items-center bg-muted/50 dark:bg-muted/30 rounded-lg p-0.5 sm:p-1 border border-border/60 dark:border-border/40">
            <button
              onClick={() => onNavigate("PREV")}
              className="p-1 hover:bg-white dark:hover:bg-white/10 hover:shadow-sm rounded transition-all text-foreground"
            >
              <ChevronLeft size={16} className="sm:w-[18px] sm:h-[18px]" />
            </button>
            <button
              onClick={() => onNavigate("TODAY")}
              className="px-2 sm:px-3 py-1 text-xs sm:text-sm font-medium hover:bg-white dark:hover:bg-white/10 hover:shadow-sm rounded transition-all text-foreground"
            >
              Today
            </button>
            <button
              onClick={() => onNavigate("NEXT")}
              className="p-1 hover:bg-white dark:hover:bg-white/10 hover:shadow-sm rounded transition-all text-foreground"
            >
              <ChevronRight size={16} className="sm:w-[18px] sm:h-[18px]" />
            </button>
          </div>
        </div>

        {/* Right: View Switcher */}
        <div className="flex items-center justify-center md:justify-end gap-2 overflow-x-auto scrollbar-hide">
          <div className="flex items-center bg-muted/50 dark:bg-muted/30 rounded-lg p-0.5 sm:p-1 border border-border/60 dark:border-border/40">
            {VIEW_OPTIONS.map((v) => (
              <button
                key={v.id}
                onClick={() => onView(v.id)}
                className={`flex items-center gap-1 sm:gap-1.5 px-2 sm:px-3 py-1 sm:py-1.5 text-xs sm:text-sm font-medium rounded transition-all whitespace-nowrap ${
                  currentView === v.id
                    ? "bg-white dark:bg-white/10 shadow-sm text-blue-600 dark:text-blue-400"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                <v.icon size={14} className="sm:w-4 sm:h-4" />
                <span>{v.label}</span>
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default CalendarToolbar;
