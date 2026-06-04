"use client";

import React from "react";
import moment from "moment";
import { X, Clock, MapPin, User, FileText, Tag } from "lucide-react";
import { CalendarEvent } from "./calendarMockData";

interface EventDetailModalProps {
  event: CalendarEvent | null;
  isOpen: boolean;
  onClose: () => void;
}

const TYPE_CONFIG: Record<
  CalendarEvent["type"],
  { label: string; color: string; darkColor: string; border: string }
> = {
  meeting: {
    label: "Meeting",
    color: "bg-blue-50 text-blue-700",
    darkColor: "dark:bg-blue-500/10 dark:text-blue-400",
    border: "border-blue-200 dark:border-blue-500/20",
  },
  call: {
    label: "Call",
    color: "bg-emerald-50 text-emerald-700",
    darkColor: "dark:bg-emerald-500/10 dark:text-emerald-400",
    border: "border-emerald-200 dark:border-emerald-500/20",
  },
  task: {
    label: "Task",
    color: "bg-amber-50 text-amber-700",
    darkColor: "dark:bg-amber-500/10 dark:text-amber-400",
    border: "border-amber-200 dark:border-amber-500/20",
  },
  reminder: {
    label: "Reminder",
    color: "bg-purple-50 text-purple-700",
    darkColor: "dark:bg-purple-500/10 dark:text-purple-400",
    border: "border-purple-200 dark:border-purple-500/20",
  },
  event: {
    label: "Event",
    color: "bg-rose-50 text-rose-700",
    darkColor: "dark:bg-rose-500/10 dark:text-rose-400",
    border: "border-rose-200 dark:border-rose-500/20",
  },
};

const PRIORITY_CONFIG: Record<
  CalendarEvent["priority"],
  { label: string; dot: string; text: string }
> = {
  high: { label: "High", dot: "bg-red-500", text: "text-red-600 dark:text-red-400" },
  medium: { label: "Medium", dot: "bg-yellow-500", text: "text-yellow-600 dark:text-yellow-400" },
  low: { label: "Low", dot: "bg-green-500", text: "text-green-600 dark:text-green-400" },
};

const HEADER_GRADIENTS: Record<CalendarEvent["type"], string> = {
  meeting: "from-blue-600 to-blue-700 dark:from-blue-600 dark:to-blue-800",
  call: "from-emerald-600 to-emerald-700 dark:from-emerald-600 dark:to-emerald-800",
  task: "from-amber-500 to-amber-600 dark:from-amber-500 dark:to-amber-700",
  reminder: "from-purple-600 to-purple-700 dark:from-purple-600 dark:to-purple-800",
  event: "from-rose-500 to-rose-600 dark:from-rose-500 dark:to-rose-700",
};

const EventDetailModal = ({ event, isOpen, onClose }: EventDetailModalProps) => {
  if (!isOpen || !event) return null;

  const typeConfig = TYPE_CONFIG[event.type];
  const priorityConfig = PRIORITY_CONFIG[event.priority];
  const headerGradient = HEADER_GRADIENTS[event.type];

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 dark:bg-black/60 backdrop-blur-sm p-4"
      onClick={onClose}
    >
      <div
        className="bg-white dark:bg-[#141414] rounded-2xl shadow-2xl dark:shadow-black/40 w-full max-w-lg overflow-hidden animate-in fade-in zoom-in-95 duration-200"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div
          className={`relative h-32 bg-gradient-to-br ${headerGradient} flex items-end p-6`}
        >
          <button
            onClick={onClose}
            className="absolute top-4 right-4 p-2 rounded-full bg-black/20 text-white hover:bg-black/30 transition-colors cursor-pointer"
          >
            <X size={20} />
          </button>
          <div className="text-white">
            <h2 className="text-xl sm:text-2xl font-bold line-clamp-1">
              {event.title}
            </h2>
            <div className="flex items-center gap-2 mt-1 text-white/80 text-sm">
              <Clock size={14} />
              <span>{moment(event.start).format("MMMM D, YYYY")}</span>
            </div>
          </div>
        </div>

        {/* Content */}
        <div className="p-6 space-y-5 max-h-[65vh] overflow-y-auto scrollbar-thin">
          {/* Type & Priority Badges */}
          <div className="flex items-center gap-3 flex-wrap">
            <span
              className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold border ${typeConfig.color} ${typeConfig.darkColor} ${typeConfig.border}`}
            >
              <Tag size={12} />
              {typeConfig.label}
            </span>
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold">
              <span className={`w-2 h-2 rounded-full ${priorityConfig.dot}`} />
              <span className={priorityConfig.text}>
                {priorityConfig.label} Priority
              </span>
            </span>
          </div>

          {/* Time */}
          <div className="flex gap-4">
            <div className="mt-0.5 text-muted-foreground">
              <Clock size={18} />
            </div>
            <div>
              <p className="font-semibold text-sm text-foreground">Time</p>
              <p className="text-sm text-muted-foreground">
                {moment(event.start).format("h:mm A")} –{" "}
                {moment(event.end).format("h:mm A")}
                <span className="ml-2 text-xs opacity-70">
                  ({moment(event.end).from(event.start, true)})
                </span>
              </p>
            </div>
          </div>

          {/* Location */}
          {event.location && (
            <div className="flex gap-4">
              <div className="mt-0.5 text-muted-foreground">
                <MapPin size={18} />
              </div>
              <div>
                <p className="font-semibold text-sm text-foreground">
                  Location
                </p>
                <p className="text-sm text-muted-foreground">
                  {event.location}
                </p>
              </div>
            </div>
          )}

          {/* Organizer */}
          {event.organizer && (
            <div className="flex gap-4">
              <div className="mt-0.5 text-muted-foreground">
                <User size={18} />
              </div>
              <div>
                <p className="font-semibold text-sm text-foreground">
                  Organizer
                </p>
                <p className="text-sm text-muted-foreground">
                  {event.organizer}
                </p>
              </div>
            </div>
          )}

          {/* Description */}
          {event.description && (
            <div className="flex gap-4 border-t border-border/60 dark:border-border/40 pt-5">
              <div className="mt-0.5 text-muted-foreground">
                <FileText size={18} />
              </div>
              <div className="flex-1">
                <p className="font-semibold text-sm text-foreground mb-1.5">
                  Description
                </p>
                <p className="text-sm text-muted-foreground leading-relaxed">
                  {event.description}
                </p>
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="px-6 py-4 border-t border-border/60 dark:border-border/40 bg-muted/30 dark:bg-white/[0.02] flex justify-end">
          <button
            onClick={onClose}
            className="px-5 py-2 text-sm font-medium rounded-lg bg-foreground text-background hover:opacity-90 transition-opacity cursor-pointer"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};

export default EventDetailModal;
