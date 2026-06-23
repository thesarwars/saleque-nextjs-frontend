"use client";

import React from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import type { AnalyticsActivityItem } from "@/lib/analytics/types";
import { formatActivityTime, resolveActorLabel, formatActivityKind } from "@/lib/analytics/chartHelpers";

interface RecentActivityProps {
  data?: AnalyticsActivityItem[];
  loading?: boolean;
}

export const RecentActivity = ({ data, loading = false }: RecentActivityProps) => {
  const activities = data ?? [];
  const isEmpty = !loading && activities.length === 0;

  return (
    <Card className="bg-[#f9fafb] dark:bg-[#10100f] border border-border/50 dark:border-none flex flex-col h-[480px] py-5">
      <CardHeader className="flex flex-row items-center justify-between">
        <CardTitle className="text-lg font-bold">Recent Activity</CardTitle>
      </CardHeader>
      <CardContent className="flex-1 p-0 overflow-hidden">
        {loading ? (
          <div className="divide-y divide-border/30">
            {Array.from({ length: 5 }).map((_, i) => (
              <div key={i} className="px-6 py-3 flex items-start gap-4">
                <Skeleton className="mt-1.5 w-2 h-2 rounded-full shrink-0" />
                <div className="flex-1 space-y-1.5">
                  <Skeleton className="h-4 w-1/2 rounded" />
                  <Skeleton className="h-3 w-3/4 rounded" />
                  <Skeleton className="h-2.5 w-1/4 rounded" />
                </div>
              </div>
            ))}
          </div>
        ) : isEmpty ? (
          <div className="flex items-center justify-center h-full">
            <p className="text-sm text-muted-foreground">No recent activity</p>
          </div>
        ) : (
          <div className="divide-y divide-border/30 overflow-y-auto h-full">
            {activities.slice(0, 10).map((activity) => {
              const actor = resolveActorLabel(activity.actor);
              const kindLabel = formatActivityKind(activity.kind, activity.subject);
              const timeLabel = formatActivityTime(activity.occurredAt);

              return (
                <div key={activity.id} className="px-6 py-2 flex items-start gap-4">
                  <div className="mt-1.5 w-2 h-2 rounded-full bg-slate-400 dark:bg-white shrink-0" />
                  <div className="space-y-1 min-w-0">
                    <p className="text-sm font-semibold text-foreground dark:text-white truncate">
                      {kindLabel}
                    </p>
                    <p className="text-xs text-muted-foreground truncate">
                      {actor}
                    </p>
                    <p className="text-[10px] text-muted-foreground/60">{timeLabel}</p>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </CardContent>
    </Card>
  );
};
