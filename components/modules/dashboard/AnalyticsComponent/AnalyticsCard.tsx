import React from "react";
import { cn } from "@/lib/utils";
import { Card, CardContent } from "@/components/ui/card";

interface AnalyticsCardProps {
  title: string;
  value: string;
  trend: string;
  isPositive: boolean;
  icon: React.ReactNode;
}

export const AnalyticsCard: React.FC<AnalyticsCardProps> = ({
  title,
  value,
  trend,
  isPositive,
  icon,
}) => {
  return (
    <Card className="bg-[#f9fafb] dark:bg-[#1c1c1b] border border-border/50 dark:border-none">
      <CardContent>
        <div className="flex items-center gap-3 mb-4">
          <div className="p-2 bg-muted/50 dark:bg-white/5 rounded-lg text-muted-foreground flex items-center justify-center w-9 h-9">
            {icon}
          </div>
          <p className="text-sm font-medium text-muted-foreground">{title}</p>
        </div>
        <div className="space-y-1">
          <h3 className="text-2xl font-bold text-foreground dark:text-white">{value}</h3>
          <p className={cn(
            "text-xs font-medium",
            isPositive ? "text-emerald-500" : "text-rose-500"
          )}>
            {trend}
          </p>
        </div>
      </CardContent>
    </Card>
  );
};
