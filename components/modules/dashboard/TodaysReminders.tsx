"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

import ListChecksSVGComponent from "@/public/assets/saleque-icons/ListChecks";
import CircleSVGComponent from "@/public/assets/saleque-icons/Circle";
import CheckSVGComponent from "@/public/assets/saleque-icons/Check";
import { cn } from "@/lib/utils";
import { listMyToday } from "@/lib/task/api";
import type { Task } from "@/lib/task/types";

const priorityColors: Record<string, string> = {
  High: "text-red-500 bg-red-500/10",
  Medium: "text-yellow-500 bg-yellow-500/10",
  Low: "text-green-500 bg-green-500/10",
};

/** ISO datetime → "10:30 AM"; empty when there is no due time. */
function formatDueTime(dueAt: string | null): string {
  if (!dueAt) return "";
  const d = new Date(dueAt);
  if (Number.isNaN(d.getTime())) return "";
  return d.toLocaleTimeString(undefined, { hour: "numeric", minute: "2-digit" });
}

export const TodaysReminders = () => {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => {
    let active = true;
    listMyToday()
      .then((res) => {
        if (active) setTasks(res.items);
      })
      .catch(() => {
        if (active) setError(true);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  return (
    <div className="w-full">
      <h2 className="text-foreground font-semibold text-base mb-3 text-left">
        Today&apos;s Reminders
      </h2>

      {loading ? (
        <div className="flex flex-col gap-3">
          {[0, 1, 2].map((i) => (
            <div
              key={i}
              className="h-[92px] rounded-xl bg-muted/40 dark:bg-white/5 animate-pulse"
            />
          ))}
        </div>
      ) : error ? (
        <p className="text-sm text-muted-foreground py-6 text-center">
          Couldn&apos;t load your reminders. Try again shortly.
        </p>
      ) : tasks.length === 0 ? (
        <p className="text-sm text-muted-foreground py-6 text-center">
          Nothing due today — you&apos;re all caught up.
        </p>
      ) : (
        <div className="flex flex-col gap-3">
          {tasks.map((task) => {
            const completed = Boolean(task.completedAt);
            const dueTime = formatDueTime(task.dueAt);
            return (
              <Link
                key={task.id}
                href={`/task/${task.id}`}
                className={cn(
                  "flex items-start justify-between p-4 rounded-xl bg-white dark:bg-[#111111] border border-border/60 dark:border-transparent hover:border-border/80 dark:hover:border-border/50 hover:brightness-95 dark:hover:brightness-110 transition-all group",
                  completed && "opacity-60"
                )}
              >
                <div className="flex items-start gap-4">
                  <span className="mt-1">
                    {completed ? (
                      <div className="w-5 h-5 rounded-full bg-black dark:bg-white flex items-center justify-center">
                        <CheckSVGComponent
                          className="w-3.5 h-3.5 text-white dark:text-black"
                          color="currentColor"
                        />
                      </div>
                    ) : (
                      <CircleSVGComponent className="w-5 h-5 text-muted-foreground" />
                    )}
                  </span>
                  <div className="flex flex-col gap-1">
                    <span
                      className={cn(
                        "text-sm font-medium text-foreground",
                        completed && "line-through text-muted-foreground"
                      )}
                    >
                      {task.name}
                    </span>
                    <div className="flex items-center gap-1.5 mt-1 text-blue-500">
                      <ListChecksSVGComponent color="currentColor" width={16} height={16} />
                      <span className="text-xs font-medium">Task</span>
                    </div>
                  </div>
                </div>

                <div className="flex flex-col items-end justify-between self-stretch">
                  {priorityColors[task.priority] && (
                    <span
                      className={cn(
                        "text-[10px] font-bold px-2 py-0.5 rounded",
                        priorityColors[task.priority]
                      )}
                    >
                      {task.priority}
                    </span>
                  )}
                  {dueTime && (
                    <span className="text-xs text-muted-foreground">{dueTime}</span>
                  )}
                </div>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
};
