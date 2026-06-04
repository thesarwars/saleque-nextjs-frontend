"use client";

import React, { useState, useCallback } from "react";
import { Calendar, momentLocalizer, View } from "react-big-calendar";
import moment from "moment";
import "react-big-calendar/lib/css/react-big-calendar.css";

import CalendarToolbar from "./CalendarToolbar";
import CalendarEventCard from "./CalendarEventCard";
import EventDetailModal from "./EventDetailModal";
import { MOCK_EVENTS, CalendarEvent } from "./calendarMockData";
import "./CalendarStyles.css";

const localizer = momentLocalizer(moment);

/** Color map per event type */
const EVENT_COLORS: Record<
  CalendarEvent["type"],
  { bg: string; border: string }
> = {
  meeting: { bg: "#3b82f6", border: "#1d4ed8" },
  call: { bg: "#10b981", border: "#059669" },
  task: { bg: "#f59e0b", border: "#d97706" },
  reminder: { bg: "#8b5cf6", border: "#7c3aed" },
  event: { bg: "#f43f5e", border: "#e11d48" },
};

/** Creates a memoizable event component bound to the current view */
function createEventComponent(currentView: View) {
  function EventCard({ event }: { event: CalendarEvent }) {
    return <CalendarEventCard event={event} currentView={currentView} />;
  }
  return EventCard;
}

const CalendarView = () => {
  const [view, setView] = useState<View>("month");
  const [currentDate, setCurrentDate] = useState(new Date());
  const [selectedEvent, setSelectedEvent] = useState<CalendarEvent | null>(
    null
  );
  const [isModalOpen, setIsModalOpen] = useState(false);

  // ── Event Selection ──
  const handleSelectEvent = useCallback((event: CalendarEvent) => {
    setSelectedEvent(event);
    setIsModalOpen(true);
  }, []);

  const handleCloseModal = useCallback(() => {
    setIsModalOpen(false);
    setSelectedEvent(null);
  }, []);

  // ── Event Style Getter ──
  const eventStyleGetter = useCallback((event: CalendarEvent) => {
    const colors = EVENT_COLORS[event.type] || EVENT_COLORS.meeting;

    return {
      style: {
        backgroundColor: colors.bg,
        borderRadius: "6px",
        opacity: 0.92,
        color: "white",
        border: "none",
        borderLeft: `4px solid ${colors.border}`,
        display: "block",
        padding: "4px 8px",
        fontSize: "12px",
        fontWeight: "500" as const,
        boxShadow: "0 1px 3px rgba(0,0,0,0.12)",
      },
    };
  }, []);

  // ── Custom Event Component ──
  const CustomEvent = createEventComponent(view);

  return (
    <div className="h-full flex flex-col">
      {/* Calendar Container */}
      <div className="flex-1 min-h-[600px] bg-white dark:bg-[#111111] rounded-2xl shadow-sm border border-border/60 dark:border-border/40 overflow-hidden flex flex-col transition-colors duration-200">
        <div className="flex-1 overflow-x-auto scrollbar-thin">
          <div
            className="min-w-full md:min-w-0"
            style={{
              minWidth: view === "month" ? "100%" : "700px",
              height: "100%",
            }}
          >
            <Calendar<CalendarEvent>
              localizer={localizer}
              events={MOCK_EVENTS}
              startAccessor="start"
              endAccessor="end"
              view={view}
              onView={setView}
              date={currentDate}
              onNavigate={setCurrentDate}
              onSelectEvent={handleSelectEvent}
              eventPropGetter={eventStyleGetter}
              components={{
                toolbar: CalendarToolbar,
                event: CustomEvent,
              }}
              className="p-3 sm:p-4 sq-calendar"
              style={{ height: "100%" }}
              popup
            />
          </div>
        </div>
      </div>

      {/* Event Detail Modal */}
      <EventDetailModal
        event={selectedEvent}
        isOpen={isModalOpen}
        onClose={handleCloseModal}
      />
    </div>
  );
};

export default CalendarView;
