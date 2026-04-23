
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

const activities = [
  {
    status: "Deal Closed",
    detail: "Tech Consultant - $5,200",
    time: "2h ago",
  },
  {
    status: "New Leads",
    detail: "Sarah Johnson from StartupCo",
    time: "4h ago",
  },
  {
    status: "Meeting Completed",
    detail: "With XYZ Infotech",
    time: "2h ago",
  },
  {
    status: "Deal Closed",
    detail: "Tech Consultant - $5,200",
    time: "2h ago",
  },
  {
    status: "Deal Closed",
    detail: "Tech Consultant - $5,200",
    time: "2h ago",
  },
];

export const RecentActivity = () => {
  return (
    <Card className="bg-[#f9fafb] dark:bg-[#10100f] border border-border/50 dark:border-none flex flex-col h-[480px] py-5">
      <CardHeader className="flex flex-row items-center justify-between ">
        <CardTitle className="text-lg font-bold">Recent Activity</CardTitle>
        <button className="text-xs text-muted-foreground hover:text-foreground transition-colors">
          View all Activities
        </button>
      </CardHeader>
      <CardContent className="flex-1 p-0">
        <div className="divide-y divide-border/30">
          {activities.map((activity, index) => (
            <div key={index} className="px-6 py-2 flex items-start gap-4">
              <div className="mt-1.5 w-2 h-2 rounded-full bg-slate-400 dark:bg-white shrink-0" />
              <div className="space-y-1">
                <p className="text-sm font-semibold text-foreground dark:text-white">
                  {activity.status}
                </p>
                <p className="text-xs text-muted-foreground">
                  {activity.detail}
                </p>
                <p className="text-[10px] text-muted-foreground/60">
                  {activity.time}
                </p>
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
};
