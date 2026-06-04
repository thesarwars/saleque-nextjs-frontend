"use client";

import React from "react";
import moment from "moment";
import { Clock } from "lucide-react";
import { CalendarEvent } from "./calendarMockData";
import { View } from "react-big-calendar";

interface CalendarEventCardProps {
  event: CalendarEvent;
  currentView: View;
}

const CalendarEventCard = ({ event, currentView }: CalendarEventCardProps) => {
  return (
    <div className="flex flex-col h-full leading-snug overflow-hidden">
      <div className="font-bold text-[11px] sm:text-[12px] truncate mb-0.5">
        {event.title}
      </div>
      {currentView !== "month" && (
        <div className="text-[10px] opacity-90 flex items-center gap-1 flex-wrap">
          <Clock size={10} strokeWidth={3} className="shrink-0" />
          <span className="truncate">
            {moment(event.start).format("h:mm")} –{" "}
            {moment(event.end).format("h:mm A")}
          </span>
        </div>
      )}
    </div>
  );
};

export default CalendarEventCard;
