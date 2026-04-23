"use client";

import React from "react";
import CallSVGComponent from "@/public/assets/saleque-icons/Call";
import ListChecksSVGComponent from "@/public/assets/saleque-icons/ListChecks";
import MeetingSVGComponent from "@/public/assets/saleque-icons/Meeting";
import CircleSVGComponent from "@/public/assets/saleque-icons/Circle";
import CheckSVGComponent from "@/public/assets/saleque-icons/Check";
import { cn } from "@/lib/utils";

interface Reminder {
  id: string;
  title: string;
  contactName: string;
  type: "Call" | "Tasks" | "Meeting";
  priority: "High" | "Medium" | "Low";
  time: string;
  completed: boolean;
}

const REMINDERS: Reminder[] = [
  {
    id: "1",
    title: "Call John Smith - Demo Follow-up",
    contactName: "John Smith",
    type: "Call",
    priority: "High",
    time: "10:30 AM",
    completed: false,
  },
  {
    id: "2",
    title: "Follow-up on pricing discussion",
    contactName: "Emma Davis",
    type: "Tasks",
    priority: "Low",
    time: "5:00 PM",
    completed: true,
  },
  {
    id: "3",
    title: "Send proposal to TechCorp",
    contactName: "Sarah Johnson",
    type: "Call",
    priority: "Medium",
    time: "2:00 PM",
    completed: false,
  },
  {
    id: "4",
    title: "Product demo with StartupXYZ",
    contactName: "Mike Chen",
    type: "Meeting",
    priority: "High",
    time: "10:30 AM",
    completed: false,
  },
];

const priorityColors = {
  High: "text-red-500 bg-red-500/10",
  Medium: "text-yellow-500 bg-yellow-500/10",
  Low: "text-green-500 bg-green-500/10",
};

export const TodaysReminders: React.FC = () => {
  return (
    <div className="w-full">
      <h2 className="text-foreground font-semibold text-base mb-3 text-left">Today&apos;s Reminders</h2>
      <div className="flex flex-col gap-3">
        {REMINDERS.map((reminder) => (
          <div
            key={reminder.id}
            className={cn(
              "flex items-start justify-between p-4 rounded-xl bg-white dark:bg-[#111111] border border-border/60 dark:border-transparent hover:border-border/80 dark:hover:border-border/50 hover:brightness-95 dark:hover:brightness-110 transition-all group",
              reminder.completed && "opacity-60"
            )}
          >
            <div className="flex items-start gap-4">
              <button className="mt-1">
                {reminder.completed ? (
                   <div className="w-5 h-5 rounded-full bg-black dark:bg-white flex items-center justify-center">
                      <CheckSVGComponent className="w-3.5 h-3.5 text-white dark:text-black" color="currentColor" />
                   </div>
                ) : (
                  <CircleSVGComponent className="w-5 h-5 text-muted-foreground" />
                )}
              </button>
              <div className="flex flex-col gap-1">
                <span className={cn(
                  "text-sm font-medium text-foreground",
                  reminder.completed && "line-through text-muted-foreground"
                )}>
                  {reminder.title}
                </span>
                <span className="text-xs text-muted-foreground">
                  {reminder.contactName}
                </span>
                <div className="flex items-center gap-1.5 mt-1 text-blue-500">
                  {reminder.type === "Call" && <CallSVGComponent color="currentColor" width={16} height={16} />}
                  {reminder.type === "Tasks" && <ListChecksSVGComponent color="currentColor" width={16} height={16} />}
                  {reminder.type === "Meeting" && <MeetingSVGComponent color="currentColor" width={16} height={16} />}
                  <span className="text-xs font-medium">{reminder.type}</span>
                </div>
              </div>
            </div>
            
            <div className="flex flex-col items-end justify-between self-stretch">
              <span className={cn(
                "text-[10px] font-bold px-2 py-0.5 rounded",
                priorityColors[reminder.priority]
              )}>
                {reminder.priority}
              </span>
              <span className="text-xs text-muted-foreground">
                {reminder.time}
              </span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
