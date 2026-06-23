"use client";

import React from "react";
import { PieChart, Pie, Cell } from "recharts";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  ChartConfig,
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
} from "@/components/ui/chart";
import { Skeleton } from "@/components/ui/skeleton";
import type { LeadsBySourceItem } from "@/lib/analytics/types";
import { mapLeadsForPie, PIE_COLORS } from "@/lib/analytics/chartHelpers";

interface LeadsPieChartProps {
  data?: LeadsBySourceItem[];
  loading?: boolean;
}

export const LeadsPieChart = ({ data, loading = false }: LeadsPieChartProps) => {
  const chartData = React.useMemo(() => mapLeadsForPie(data ?? []), [data]);
  const isEmpty = !loading && chartData.length === 0;

  // Build a dynamic ChartConfig from runtime data — ChartContainer requires it
  const chartConfig = React.useMemo<ChartConfig>(() => {
    const config: ChartConfig = {};
    chartData.forEach((item, i) => {
      config[item.name] = {
        label: item.name,
        color: PIE_COLORS[i % PIE_COLORS.length],
      };
    });
    return config;
  }, [chartData]);

  const total = chartData.reduce((sum, d) => sum + d.value, 0);

  return (
    <Card className="bg-[#f9fafb] dark:bg-[#10100f] border border-border/50 dark:border-none h-full w-full py-5">
      <CardHeader>
        <CardTitle className="text-lg font-bold">Leads Source</CardTitle>
      </CardHeader>
      <CardContent>
        {loading ? (
          <div className="flex flex-col items-center gap-6">
            <Skeleton className="w-[170px] h-[170px] rounded-full" />
            <div className="w-full space-y-3">
              {Array.from({ length: 3 }).map((_, i) => (
                <Skeleton key={i} className="h-4 w-full rounded" />
              ))}
            </div>
          </div>
        ) : isEmpty ? (
          <div className="flex items-center justify-center h-[300px]">
            <p className="text-sm text-muted-foreground">No leads for this period</p>
          </div>
        ) : (
          <div className="flex flex-col items-center">
            <ChartContainer config={chartConfig} className="mx-auto aspect-square h-[250px] w-full">
              <PieChart>
                <ChartTooltip
                  cursor={false}
                  content={<ChartTooltipContent hideLabel />}
                />
                <Pie
                  data={chartData}
                  dataKey="value"
                  nameKey="name"
                  innerRadius={65}
                  outerRadius={85}
                  paddingAngle={5}
                  stroke="none"
                >
                  {chartData.map((entry, index) => (
                    <Cell
                      key={`cell-${index}`}
                      fill={PIE_COLORS[index % PIE_COLORS.length]}
                    />
                  ))}
                </Pie>
              </PieChart>
            </ChartContainer>

            {/* Legend — max 8 items visible, scrollable if more */}
            <div className="w-full space-y-2 mt-4 max-h-[150px] overflow-y-auto pr-1">
              {chartData.map((item, i) => {
                const pct = total > 0 ? ((item.value / total) * 100).toFixed(1) : "0.0";
                return (
                  <div key={item.name} className="flex items-center justify-between text-sm">
                    <div className="flex items-center gap-2 min-w-0">
                      <div
                        className="w-3 h-3 rounded shrink-0"
                        style={{ backgroundColor: PIE_COLORS[i % PIE_COLORS.length] }}
                      />
                      <span className="text-muted-foreground truncate">{item.name}</span>
                    </div>
                    <span className="font-semibold text-foreground dark:text-white shrink-0 ml-2">
                      {pct}%
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
};
