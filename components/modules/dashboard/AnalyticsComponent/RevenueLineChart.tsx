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

const chartData = [
  { month: "Aug", revenue: 24000 },
  { month: "Sep", revenue: 32000 },
  { month: "Oct", revenue: 28000 },
  { month: "Nov", revenue: 26000 },
  { month: "Dec", revenue: 25000 },
  { month: "Jan", revenue: 30000 },
  { month: "Feb", revenue: 29000 },
  { month: "Mar", revenue: 28000 },
  { month: "Apr", revenue: 29500 },
  { month: "May", revenue: 25000 },
  { month: "Jun", revenue: 26000 },
  { month: "Jul", revenue: 23000 },
];

const chartConfig = {
  revenue: {
    label: "Revenue",
    color: "#f59e0b", // Orange/Amber from Figma
  },
} satisfies ChartConfig;

export const RevenueLineChart = () => {
  return (
    <Card className="bg-[#f9fafb] dark:bg-[#10100f] border border-border/50 dark:border-none h-full w-full py-5">
      <CardHeader>
        <CardTitle className="text-lg font-bold">Revenue Trend</CardTitle>
      </CardHeader>
      <CardContent>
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
              dataKey="month"
              tickLine={false}
              axisLine={false}
              tickMargin={10}
              tick={{ fill: "#666", fontSize: 12 }}
            />
            <YAxis
              tickLine={false}
              axisLine={false}
              tickMargin={10}
              tickFormatter={(value) => `$${value / 1000}k`}
              tick={{ fill: "#666", fontSize: 12 }}
              domain={[15000, 45000]}
              ticks={[15000, 20000, 25000, 30000, 35000, 40000, 45000]}
            />
            <ChartTooltip
              content={<ChartTooltipContent indicator="line" />}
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
      </CardContent>
    </Card>
  );
};
