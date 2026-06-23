"use client";

import React from "react";
import {
  XAxis,
  YAxis,
  CartesianGrid,
  Area,
  AreaChart,
} from "recharts";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  ChartConfig,
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
} from "@/components/ui/chart";
import { Skeleton } from "@/components/ui/skeleton";
import type { RevenueSeries } from "@/lib/analytics/types";
import { formatCents } from "@/lib/analytics/kpiHelpers";
import { mapRevenueSeriesPoints, isAllZero } from "@/lib/analytics/chartHelpers";

const chartConfig = {
  revenue: {
    label: "Revenue",
    color: "#f59e0b", // Orange/Amber from Figma
  },
} satisfies ChartConfig;

interface RevenueLineChartProps {
  data?: RevenueSeries;
  loading?: boolean;
}

export const RevenueLineChart = ({ data, loading = false }: RevenueLineChartProps) => {
  const chartData = React.useMemo(() => mapRevenueSeriesPoints(data?.points ?? []), [data]);
  const currency = data?.currency ?? "USD";
  const isEmpty = !loading && (chartData.length === 0 || isAllZero(chartData));

  return (
    <Card className="bg-[#f9fafb] dark:bg-[#10100f] border border-border/50 dark:border-none h-full w-full py-5">
      <CardHeader>
        <CardTitle className="text-lg font-bold">Revenue Trend</CardTitle>
      </CardHeader>
      <CardContent>
        {loading ? (
          <div className="h-[300px] w-full space-y-3 flex flex-col justify-end">
            <Skeleton className="h-[220px] w-full rounded-lg" />
            <div className="flex gap-2">
              {Array.from({ length: 6 }).map((_, i) => (
                <Skeleton key={i} className="h-3 flex-1 rounded" />
              ))}
            </div>
          </div>
        ) : isEmpty ? (
          <div className="h-[300px] w-full flex items-center justify-center">
            <p className="text-sm text-muted-foreground">No revenue data for this period</p>
          </div>
        ) : (
          <ChartContainer config={chartConfig} className="h-[300px] w-full">
            <AreaChart
              data={chartData}
              margin={{
                top: 10,
                right: 10,
                left: -20,
                bottom: 0,
              }}
            >
              <defs>
                <linearGradient id="colorRevenue" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="var(--color-revenue)" stopOpacity={0.1} />
                  <stop offset="95%" stopColor="var(--color-revenue)" stopOpacity={0} />
                </linearGradient>
              </defs>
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
                tickMargin={10}
                tickFormatter={(value: number) => formatCents(value * 100, currency).replace(/\.00$/, "")}
                tick={{ fill: "#666", fontSize: 12 }}
              />
              <ChartTooltip
                content={
                  <ChartTooltipContent
                    indicator="line"
                    formatter={(value: unknown) =>
                      typeof value === "number"
                        ? formatCents(value * 100, currency)
                        : String(value)
                    }
                  />
                }
              />
              <Area
                type="natural"
                dataKey="revenue"
                stroke="var(--color-revenue)"
                strokeWidth={2}
                fillOpacity={1}
                fill="url(#colorRevenue)"
                dot={{
                  r: 4,
                  fill: "var(--color-revenue)",
                  strokeWidth: 2,
                  stroke: "hsl(var(--card))",
                }}
                activeDot={{
                  r: 6,
                  strokeWidth: 0,
                }}
              />
            </AreaChart>
          </ChartContainer>
        )}
      </CardContent>
    </Card>
  );
};
