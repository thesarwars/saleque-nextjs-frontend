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

const chartData = [
  { status: "Won", deals: 8, amount: 85900 },
  { status: "InProgress", deals: 11, amount: 125240 },
  { status: "Lost", deals: 10, amount: 86000 },
];

const chartConfig = {
  deals: {
    label: "Deals",
    color: "#ffccb3", // Peach
  },
} satisfies ChartConfig;

export const DealStatusBarChart = () => {
  return (
    <Card className="bg-[#f9fafb] dark:bg-[#10100f] border border-border/50 dark:border-none h-[480px] w-full py-5">
      <CardHeader>
        <CardTitle className="text-lg font-bold">Deal Status Overview</CardTitle>
      </CardHeader>
      <CardContent className="pb-0 px-0 pt-4">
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
              dataKey="status"
              tickLine={false}
              axisLine={false}
              tickMargin={10}
              tick={{ fill: "#666", fontSize: 12 }}
            />
            <YAxis
              tickLine={false}
              axisLine={false}
              tick={{ fill: "#666", fontSize: 12 }}
              domain={[0, 12]}
              ticks={[0, 3, 6, 9, 12]}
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

        <div className="mt-4 bg-muted/30 dark:bg-[#1d1d1d] rounded-b-xl px-6 py-3">
          <div className="flex items-center justify-between text-xs py-2 border-b border-border/50 dark:border-white/5">
            <div className="flex gap-2 w-1/3 text-emerald-500 font-medium">Won</div>
            <div className="w-1/3 text-muted-foreground text-center">8 deals</div>
            <div className="w-1/3 text-right font-semibold text-foreground dark:text-white">$85,900</div>
          </div>
          <div className="flex items-center justify-between text-xs py-2 border-b border-border/50 dark:border-white/5">
            <div className="flex gap-2 w-1/3 text-orange-400 font-medium">InProgress</div>
            <div className="w-1/3 text-muted-foreground text-center">7 deals</div>
            <div className="w-1/3 text-right font-semibold text-foreground dark:text-white">$125,240</div>
          </div>
          <div className="flex items-center justify-between text-xs py-2">
            <div className="flex gap-2 w-1/3 text-rose-500 font-medium">Lost</div>
            <div className="w-1/3 text-muted-foreground text-center">6 deals</div>
            <div className="w-1/3 text-right font-semibold text-foreground dark:text-white">$86,000</div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};
