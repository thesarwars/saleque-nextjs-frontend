
import Analytics from "@/public/assets/saleque-icons/Analytics";
import Refresh from "@/public/assets/saleque-icons/Refresh";
import ArrowDown from "@/public/assets/saleque-icons/ArrowDown";
import Download from "@/public/assets/saleque-icons/Download";
import Dollar from "@/public/assets/saleque-icons/Dollar";
import Deals from "@/public/assets/saleque-icons/Deals";
import LeadChart from "@/public/assets/saleque-icons/LeadChart";

import { Button } from "@/components/ui/button";
import { AnalyticsCard } from "@/components/modules/dashboard/AnalyticsComponent/AnalyticsCard";
import { RevenueLineChart } from "@/components/modules/dashboard/AnalyticsComponent/RevenueLineChart";
import { LeadsPieChart } from "@/components/modules/dashboard/AnalyticsComponent/LeadsPieChart";
import { DealStatusBarChart } from "@/components/modules/dashboard/AnalyticsComponent/DealStatusBarChart";
import { RecentActivity } from "@/components/modules/dashboard/AnalyticsComponent/RecentActivity";

export default function AnalyticsPage() {
  return (
    <div className="space-y-6 p-6 bg-[#fefeff] dark:bg-transparent">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="p-2.5 bg-card dark:bg-[#1c1c1b] rounded-lg border border-border/50">
            <Analytics className="w-6 h-6 text-foreground" />
          </div>
          <h1 className="text-3xl font-bold tracking-tight text-foreground dark:text-white">
            Analytics Overview
          </h1>
        </div>

        <div className="flex items-center gap-3">
          <Button variant="outline" size="icon" className="w-10 h-10 rounded-lg dark:bg-[#10100f] dark:border-border/50">
            <Refresh className="w-6 h-6 text-muted-foreground" />
          </Button>
          
          <Button variant="outline" className="h-10 px-4 rounded-lg gap-2 font-medium dark:bg-[#10100f] dark:border-border/50">
            Last year
            <ArrowDown className="w-4 h-4 text-muted-foreground" />
          </Button>

          <Button className="h-10 px-4 rounded-lg gap-2 font-medium bg-foreground text-background dark:bg-white dark:text-black hover:opacity-90">
            <Download className="w-5 h-5" />
            Export Data
          </Button>
        </div>
      </div>

      {/* Stat Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-6">
        <AnalyticsCard
          title="Total Revenue"
          value="$42,500"
          trend="+8.5% vs Last Period"
          isPositive={true}
          icon={<Dollar className="w-5 h-5" />}
        />
        <AnalyticsCard
          title="Deal Closed"
          value="23"
          trend="+12% vs Last Period"
          isPositive={true}
          icon={<Deals className="w-5 h-5" />}
        />
        <AnalyticsCard
          title="New Leads"
          value="156"
          trend="-3.5% vs Last Period"
          isPositive={false}
          icon={<LeadChart className="w-5 h-5" />}
        />
        <AnalyticsCard
          title="Conversation Rate"
          value="243"
          trend="+2.1% vs Last Period"
          isPositive={true}
          icon={<Refresh className="w-5 h-5" />}
        />
      </div>

      {/* Main Charts Section */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6 items-stretch">
        <div className="xl:col-span-2 flex">
          <RevenueLineChart />
        </div>
        <div className="xl:col-span-1 flex">
          <LeadsPieChart />
        </div>
      </div>

      {/* Bottom Section */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6 pb-6">
        <DealStatusBarChart />
        <RecentActivity />
      </div>
    </div>
  );
}
