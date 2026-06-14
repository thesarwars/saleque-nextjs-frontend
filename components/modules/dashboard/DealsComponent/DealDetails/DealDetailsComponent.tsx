"use client";

import React, { useState } from "react";
import { PanelRightOpen } from "lucide-react";
import { Deal } from "../DealsDemoData";
import { cn } from "@/lib/utils";

// Reusable Components
import { DetailsTabs } from "../../../../shared/CommonPageDetailsComponent/DetailsTabs";
import { DetailsSidebar } from "../../../../shared/CommonPageDetailsComponent/DetailsSidebar";
import { DetailsPageHeaderActions } from "../../../../shared/CommonPageDetailsComponent/DetailsPageHeaderActions";

// Sidebar Card Components
import DealOverviewCard from "../../../../shared/CommonPageDetailsComponent/SidebarCard/DealOverviewCard";
import CompanyInfoCard from "../../../../shared/CommonPageDetailsComponent/SidebarCard/CompanyInfoCard";
import AIInsightsCard from "../../../../shared/CommonPageDetailsComponent/SidebarCard/AIInsightsCard";
import AISuggestedActionsCard from "../../../../shared/CommonPageDetailsComponent/SidebarCard/AISuggestedActionsCard";
import TagGroupCard from "../../../../shared/CommonPageDetailsComponent/SidebarCard/TagGroupCard";
import DealHealthCard from "./DealHealthCard";

// Icons 
import Source from "@/public/assets/saleque-icons/Source";
import CalendarNew from "@/public/assets/saleque-icons/CalendarNew";
import Activity from "@/public/assets/saleque-icons/Activity";
import Warning from "@/public/assets/saleque-icons/Warning";
import KanbanView from "@/public/assets/saleque-icons/KanbanView";
import ManyUser from "@/public/assets/saleque-icons/ManyUser";
import Dollar from "@/public/assets/saleque-icons/Dollar";
import LocationPoint from "@/public/assets/saleque-icons/LocationPoint";
import OpenDeal from "@/public/assets/saleque-icons/OpenDeal";
import DotsThreeVertical from "@/public/assets/saleque-icons/DotsThreeVertical";
import Plus from "@/public/assets/saleque-icons/Plus";

// Tab Contents
import { ActivityTimeline } from "@/components/shared/CommonPageDetailsComponent/TabsComponent/ActivityTimeline";
import { AiInsightContent } from "@/components/shared/CommonPageDetailsComponent/TabsComponent/AiInsightContent";
import { NotesContent } from "@/components/shared/CommonPageDetailsComponent/TabsComponent/NotesContent";
import { DealsContent } from "@/components/shared/CommonPageDetailsComponent/TabsComponent/DealsContent";
import { TasksContent } from "@/components/shared/CommonPageDetailsComponent/TabsComponent/TasksContent";

const TAB_NAMES = ["Overview", "AI Insights", "Tasks", "Related Deals", "Notes"];

const getStatusColorClass = (stage: Deal["stage"]) => {
  switch (stage.name) {
    case "Closed Won": return "text-emerald-500 bg-emerald-500/10";
    case "Negotiation": return "text-amber-500 bg-amber-500/10";
    case "Proposal": return "text-blue-500 bg-blue-500/10";
    case "Qualification": return "text-orange-500 bg-orange-500/10";
    case "Closed Lost": return "text-red-500 bg-red-500/10";
    default: return "text-muted-foreground bg-muted/10";
  }
};

const getPriorityColorClass = (priority: Deal["priority"]) => {
    switch (priority) {
      case "High": return "text-red-500 bg-red-500/10";
      case "Medium": return "text-amber-500 bg-amber-500/10";
      case "Low": return "text-blue-500 bg-blue-500/10";
      default: return "text-muted-foreground bg-muted/10";
    }
  };

interface TabContentRendererProps {
  activeTab: string;
  deal: Deal;
}

const TabContentRenderer = ({ activeTab, deal }: TabContentRendererProps) => {
  switch (activeTab) {
    case "Overview":
      return (
        <div className="flex flex-col gap-10">
            <ActivityTimeline timeline={deal.activityTimeline || []} />
        </div>
      );
    case "AI Insights":
      return <AiInsightContent insights={deal.aiInsights || []} />;
    case "Tasks":
      return <TasksContent tasks={[]} />;
    case "Related Deals":
      return <DealsContent deals={[]} />;
    case "Notes":
      return <NotesContent notes={[]} />; // Replace with real notes
    default:
      return (
        <div className="flex flex-col gap-6 h-full text-center py-20">
          <h2 className="text-lg font-bold text-foreground dark:text-white tracking-tight capitalize">{activeTab}</h2>
          <p className="text-muted-foreground italic">Tab content under development...</p>
        </div>
      );
  }
};

interface DealDetailsComponentProps {
  deal: Deal;
}

const DealDetailsComponent = ({ deal }: DealDetailsComponentProps) => {
  const [activeTab, setActiveTab] = useState("Overview");
  const [detailsOpen, setDetailsOpen] = useState(false);

  // Header Subtitle: TechCorp Inc. • John Smith • CMO
  const headerSubtitle = (
    <div className="flex flex-wrap items-center gap-2">
      <span className="text-muted-foreground">{deal.company}</span>
      <span className="text-muted-foreground/30">•</span>
      <span className="text-muted-foreground">{deal.contactName}</span>
      {/* Assuming title is available or hardcoded for sample */}
      <span className="text-muted-foreground/30">•</span>
      <span className="text-muted-foreground">CMO</span>
    </div>
  );

  // Status block (Stage and Priority)
  const headerStatus = (
    <div className="flex items-center gap-2">
      <span className={cn("text-[10px] font-bold px-2 py-0.5 rounded", getPriorityColorClass(deal.priority))}>
        {deal.priority} Priority
      </span>
      <span className={cn("text-[10px] font-bold px-2 py-0.5 rounded", getStatusColorClass(deal.stage))}>
        {deal.stage.name}
      </span>
    </div>
  );

  const stats = [
    { label: "Amount", value: `$${deal.amount.toLocaleString()}` },
    { 
        label: "Win Probability:", 
        value: (
            <div className="flex items-center gap-3 mt-1">
                <div className="w-16 h-1.5 bg-blue-500/20 rounded-full overflow-hidden shrink-0">
                    <div className="h-full bg-blue-500 rounded-full" style={{ width: `${deal.winProbability}%` }} />
                </div>
                <span className="text-sm font-bold text-blue-500">{deal.winProbability}%</span>
            </div>
        )
    }
  ];

  const headerActions = (
    <DetailsPageHeaderActions 
      actions={[
        { 
          label: "Add Task", 
          icon: <Plus height={16} width={16} color="currentColor" />,
          onClick: () => console.log("Add Task clicked") 
        },
        { 
          icon: <DotsThreeVertical height={18} width={18} color="currentColor" />, 
          onClick: () => console.log("Options clicked") 
        }
      ]}
    />
  );

  const iconProps = { width: 22, height: 22, color: "currentColor" };
  
  // Overview Card Data
  const overviewData = {
    owner: deal.owner || { name: "Unassigned" },
    source: deal.source || "N/A",
    createdDate: deal.createdAt,
    lastActivity: deal.lastUpdates,
    closeDate: deal.closeDate || { date: "N/A" },
    pipeline: deal.pipeline || "Sales Pipeline"
  };

  const overviewIcons = {
    source: <Source {...iconProps} />,
    createdDate: <CalendarNew {...iconProps} />,
    lastActivity: <Activity {...iconProps} />,
    closeDate: <Warning {...iconProps} />,
    pipeline: <KanbanView {...iconProps} />
  };

  // Company Stats
  const companyStats = [
    { label: "Employees", value: "1,200", icon: <ManyUser {...iconProps} /> },
    { label: "Annual Revenue", value: "$120,000,000", icon: <Dollar {...iconProps} /> }, 
    { label: "Pipeline Value", value: "$1,80,000", icon: <Dollar {...iconProps} /> },
    { label: "Open Deals", value: "2", icon: <OpenDeal {...iconProps} /> },
    { label: "Address", value: "456 Industrial Ave, Detroit, MI 48201", icon: <LocationPoint {...iconProps} /> },
  ];

  return (
    <div className="flex flex-col min-h-screen bg-white dark:bg-[#000000] text-foreground dark:text-white transition-colors duration-300 pb-16">
      {/* Custom Header using DetailsHeader patterns */}
      <div className="border-b border-border/50 dark:border-white/10 px-8 py-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <div className="flex flex-col sm:flex-row sm:items-center gap-4 sm:gap-10 w-full md:w-auto min-w-0">
          {/* Main Info */}
          <div className="space-y-1.5 min-w-0">
            <div className="flex flex-wrap items-center gap-3">
              <h1 className="text-2xl font-bold text-foreground dark:text-white tracking-tight leading-none">
                {deal.name}
              </h1>
              {headerStatus}
            </div>
            <div className="text-sm font-medium text-muted-foreground">
              {headerSubtitle}
            </div>
          </div>

          <div className="hidden md:block w-px h-12 bg-white/10" />

          {/* Amount / Probability */}
          <div className="flex flex-wrap items-center gap-6 sm:gap-12">
            {stats.map((stat, i) => (
              <div key={i} className="flex flex-col justify-center">
                <div className="text-xl font-bold text-foreground dark:text-white tracking-tight">
                  {stat.value}
                </div>
                <div className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest leading-none mt-1">
                  {stat.label}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Actions */}
        <div className="flex items-center gap-3">
            {headerActions}
        </div>
      </div>

      {/* Tabs */}
      <DetailsTabs
        tabs={TAB_NAMES}
        activeTab={activeTab}
        onTabChange={setActiveTab}
        rightSlot={
          <button
            type="button"
            onClick={() => setDetailsOpen(true)}
            aria-label="Open deal details"
            className="flex items-center justify-center p-2.5 rounded-xl border border-border/50 dark:border-white/20 text-muted-foreground hover:text-foreground dark:hover:text-white hover:bg-muted dark:hover:bg-white/5 transition-all active:scale-95"
          >
            <PanelRightOpen className="w-4 h-4" />
          </button>
        }
      />

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 px-8 mt-10 items-start">
        {/* Render Tab Content */}
        <div className="lg:col-span-7 min-w-0 flex flex-col h-full">
          <TabContentRenderer activeTab={activeTab} deal={deal} />
        </div>

        {/* Right Column - Sidebar */}
        <DetailsSidebar
          className="lg:col-span-5 max-w-none"
          sheetTitle="Deal Details"
          open={detailsOpen}
          onOpenChange={setDetailsOpen}
        >
          <DealOverviewCard data={overviewData} icons={overviewIcons} />
          
          <CompanyInfoCard stats={companyStats} />

          <AIInsightsCard insights={deal.aiInsights || []} />

          <DealHealthCard metrics={deal.healthMetrics || []} />

          <AISuggestedActionsCard actions={deal.aiSuggestedActions || []} />

          <TagGroupCard title="Tags" tags={deal.tags || []} />
        </DetailsSidebar>
      </div>
    </div>
  );
};

export default DealDetailsComponent;
