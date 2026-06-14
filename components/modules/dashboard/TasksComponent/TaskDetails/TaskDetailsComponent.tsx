"use client";

import React, { useState } from "react";
import { PanelRightOpen } from "lucide-react";
import { Task } from "../TasksDemoData";

import { useTaskTimer } from "@/hooks/useTaskTimer";

// Reusable Components
import { DetailsTabs } from "../../../../shared/CommonPageDetailsComponent/DetailsTabs";
import { DetailsSidebar } from "../../../../shared/CommonPageDetailsComponent/DetailsSidebar";

// Task Specific Sub-components
import TaskDetailsHeader from "./TaskDetailsHeader";
import TaskDescription from "./TaskDescription";
import TaskOverviewCard from "./TaskOverviewCard";

// Sidebar Card Components
import ProfileListCard from "../../../../shared/CommonPageDetailsComponent/SidebarCard/ProfileListCard";
import AIInsightsCard from "../../../../shared/CommonPageDetailsComponent/SidebarCard/AIInsightsCard";
import TagGroupCard from "../../../../shared/CommonPageDetailsComponent/SidebarCard/TagGroupCard";

// Tab Contents
import { ActivityTimeline } from "@/components/shared/CommonPageDetailsComponent/TabsComponent/ActivityTimeline";
import { AiInsightContent } from "@/components/shared/CommonPageDetailsComponent/TabsComponent/AiInsightContent";
import { NotesContent } from "@/components/shared/CommonPageDetailsComponent/TabsComponent/NotesContent";

// Icons 
import Source from "@/public/assets/saleque-icons/Source";
import CalendarNew from "@/public/assets/saleque-icons/CalendarNew";
import Activity from "@/public/assets/saleque-icons/Activity";
import Warning from "@/public/assets/saleque-icons/Warning";
import KanbanView from "@/public/assets/saleque-icons/KanbanView";

const TAB_NAMES = ["Overview", "AI Insights", "Notes"];

interface TabContentRendererProps {
  activeTab: string;
  task: Task;
}

const TabContentRenderer = ({ activeTab, task }: TabContentRendererProps) => {
  switch (activeTab) {
    case "Overview":
      return (
        <div className="flex flex-col gap-10">
            <TaskDescription 
                description={task.description} 
                onSave={(newDesc) => console.log("Saving description:", newDesc)} 
            />
            <ActivityTimeline timeline={task.activityTimeline || []} />
        </div>
      );
    case "AI Insights":
      return <AiInsightContent insights={task.aiInsights || []} />;
    case "Notes":
      return <NotesContent notes={[]} />; 
    default:
      return (
        <div className="flex flex-col gap-6 h-full text-center py-20">
          <h2 className="text-lg font-bold text-foreground dark:text-white tracking-tight capitalize">{activeTab}</h2>
          <p className="text-muted-foreground italic">Tab content under development...</p>
        </div>
      );
  }
};

interface TaskDetailsComponentProps {
  task: Task;
}

const TaskDetailsComponent = ({ task }: TaskDetailsComponentProps) => {
  const [activeTab, setActiveTab] = useState("Overview");
  const [detailsOpen, setDetailsOpen] = useState(false);
  const { totalSeconds, isRunning, toggleTimer, formatTime } = useTaskTimer();

  const iconProps = { width: 22, height: 22, color: "currentColor" };
  
  // Overview Card Data (Mocked where missing in task object to match Figma layout)
  const overviewData = {
    owner: { name: "Sarah Johnson", image: "/assets/avatar.jpeg" },
    source: "Existing Customer",
    createdDate: task.createdAt,
    lastActivity: "Jan 8, 2025",
    closeDate: { date: task.dueDate, status: "Overdue", isOverdue: true },
    pipeline: "Main Sales Pipeline"
  };

  const overviewIcons = {
    source: <Source {...iconProps} />,
    createdDate: <CalendarNew {...iconProps} />,
    lastActivity: <Activity {...iconProps} />,
    closeDate: <Warning {...iconProps} />,
    pipeline: <KanbanView {...iconProps} />
  };

  // Profiles
  const assignedProfiles = [
    { name: "Wanda Maximoff", role: "Account Manager", image: "/assets/avatar.jpeg" }
  ];

  const relatedContacts = [
    { name: "Jane Cooper", role: "COO", image: "/assets/avatar.jpeg" },
    { name: "Robert Fox", role: "VP Operations", image: "/assets/avatar.jpeg" }
  ];

  return (
    <div className="flex flex-col min-h-screen bg-white dark:bg-[#000000] text-foreground dark:text-white transition-colors duration-300 pb-16">
      {/* Header */}
      <TaskDetailsHeader 
        task={task}
        totalSeconds={totalSeconds}
        isRunning={isRunning}
        toggleTimer={toggleTimer}
        formatTime={formatTime}
      />

      {/* Tabs */}
      <DetailsTabs
        tabs={TAB_NAMES}
        activeTab={activeTab}
        onTabChange={setActiveTab}
        rightSlot={
          <button
            type="button"
            onClick={() => setDetailsOpen(true)}
            aria-label="Open task details"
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
          <TabContentRenderer activeTab={activeTab} task={task} />
        </div>

        {/* Right Column - Sidebar */}
        <DetailsSidebar
          className="lg:col-span-5 max-w-none"
          sheetTitle="Task Details"
          open={detailsOpen}
          onOpenChange={setDetailsOpen}
        >
          <TaskOverviewCard data={overviewData} icons={overviewIcons} />
          
          <ProfileListCard title="Assigned" profiles={assignedProfiles} />

          <ProfileListCard title="Related Contacts" profiles={relatedContacts} onAddClick={() => {}} />

          <AIInsightsCard insights={task.aiInsights || []} />

          <TagGroupCard title="Tags" tags={task.chips || []} />
        </DetailsSidebar>
      </div>
    </div>
  );
};

export default TaskDetailsComponent;
