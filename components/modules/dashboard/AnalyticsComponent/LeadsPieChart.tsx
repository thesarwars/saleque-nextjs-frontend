"use client";

import { PieChart, Pie, Cell } from "recharts";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  ChartConfig,
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
} from "@/components/ui/chart";

const chartData = [
  { name: "Website", value: 45, fill: "#ffccb3" }, // Peach
  { name: "Raffle", value: 32, fill: "#b3c6ff" },  // Light Blue
  { name: "Social Media", value: 23, fill: "#ffb3d9" }, // Light Pink
];

const chartConfig = {
  Website: {
    label: "Website",
    color: "#ffccb3",
  },
  Raffle: {
    label: "Raffle",
    color: "#b3c6ff",
  },
  "Social Media": {
    label: "Social Media",
    color: "#ffb3d9",
  },
} satisfies ChartConfig;

export const LeadsPieChart = () => {
  return (
    <Card className="bg-[#f9fafb] dark:bg-[#10100f] border border-border/50 dark:border-none h-full w-full py-5">
      <CardHeader>
        <CardTitle className="text-lg font-bold">Leads Source</CardTitle>
      </CardHeader>
      <CardContent>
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
                  <Cell key={`cell-${index}`} fill={entry.fill} />
                ))}
              </Pie>
            </PieChart>
          </ChartContainer>
          
          <div className="w-full space-y-3 mt-6">
            {chartData.map((item) => (
              <div key={item.name} className="flex items-center justify-between text-sm">
                <div className="flex items-center gap-2">
                  <div 
                    className="w-3 h-3 rounded" 
                    style={{ backgroundColor: item.fill }} 
                  />
                  <span className="text-muted-foreground">{item.name}</span>
                </div>
                <span className="font-semibold text-foreground dark:text-white">{item.value}%</span>
              </div>
            ))}
          </div>
        </div>
      </CardContent>
    </Card>
  );
};
