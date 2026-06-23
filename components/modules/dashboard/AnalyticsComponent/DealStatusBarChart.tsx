"use client";

import React from "react";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid } from "recharts";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  ChartConfig,
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
} from "@/components/ui/chart";
import { Skeleton } from "@/components/ui/skeleton";
import type { DealsByStageItem } from "@/lib/analytics/types";
import { mapDealsForBar } from "@/lib/analytics/chartHelpers";

const chartConfig = {
  deals: {
    label: "Deals",
    color: "#ffccb3", // Peach
  },
} satisfies ChartConfig;

interface DealStatusBarChartProps {
  data?: DealsByStageItem[];
  loading?: boolean;
}

export const DealStatusBarChart = ({ data, loading = false }: DealStatusBarChartProps) => {
  const chartData = React.useMemo(() => mapDealsForBar(data ?? []), [data]);
  const isEmpty = !loading && chartData.length === 0;

  return (
    <Card className="bg-[#f9fafb] dark:bg-[#10100f] border border-border/50 dark:border-none h-[480px] w-full py-5">
      <CardHeader>
        <CardTitle className="text-lg font-bold">Deal Status Overview</CardTitle>
      </CardHeader>
      <CardContent className="pb-0 px-0 pt-4">
        {loading ? (
          <div className="px-6 space-y-4">
            <div className="flex items-end gap-4 h-[250px]">
              {Array.from({ length: 3 }).map((_, i) => (
                <Skeleton key={i} className="flex-1 rounded-lg" style={{ height: `${60 + i * 30}%` }} />
              ))}
            </div>
            <div className="space-y-2 mt-4">
              {Array.from({ length: 3 }).map((_, i) => (
                <Skeleton key={i} className="h-8 w-full rounded" />
              ))}
            </div>
          </div>
        ) : isEmpty ? (
          <div className="flex items-center justify-center h-[350px]">
            <p className="text-sm text-muted-foreground">No deals</p>
          </div>
        ) : (
          <>
            <div className="px-6">
              <ChartContainer config={chartConfig} className="h-[250px] w-full">
                <BarChart
                  data={chartData}
                  margin={{
                    top: 5,
                    right: 10,
                    left: -30,
                    bottom: 0,
                  }}
                >
                  <CartesianGrid vertical={false} strokeDasharray="3 3" stroke="#333" />
                  <XAxis
                    dataKey="label"
                    tickLine={false}
                    axisLine={false}
                    tickMargin={10}
                    tick={{ fill: "#666", fontSize: 12 }}
                  />
                  <YAxis
                    tickLine={false}
                    axisLine={false}
                    tick={{ fill: "#666", fontSize: 12 }}
                    allowDecimals={false}
                  />
                  <ChartTooltip
                    cursor={{ fill: "transparent" }}
                    content={<ChartTooltipContent hideLabel />}
                  />
                  <Bar
                    dataKey="deals"
                    fill="var(--color-deals)"
                    radius={[6, 6, 6, 6]}
                    barSize={60}
                  />
                </BarChart>
              </ChartContainer>
            </div>

            <div className="mt-4 bg-muted/30 dark:bg-[#1d1d1d] rounded-b-xl px-6 py-3 max-h-[148px] overflow-y-auto">
              {chartData.map((item, i) => (
                <div
                  key={item.stageId}
                  className={`flex items-center justify-between text-xs py-2 ${
                    i < chartData.length - 1 ? "border-b border-border/50 dark:border-white/5" : ""
                  }`}
                >
                  <div className="w-1/2 font-medium text-foreground dark:text-white truncate pr-2">
                    {item.label}
                  </div>
                  <div className="w-1/4 text-muted-foreground text-center">
                    {item.deals} {item.deals === 1 ? "deal" : "deals"}
                  </div>
                </div>
              ))}
            </div>
          </>
        )}
      </CardContent>
    </Card>
  );
};
