"use client";

import React, { useState } from "react";
import { PanelRightOpen } from "lucide-react";
import { Account } from "../AccountsDemoData";

// Reusable Components
import { DetailsHeader } from "../../../../shared/CommonPageDetailsComponent/DetailsHeader";
import { DetailsTabs } from "../../../../shared/CommonPageDetailsComponent/DetailsTabs";
import { DetailsSidebar } from "../../../../shared/CommonPageDetailsComponent/DetailsSidebar";
import { DetailsPageHeaderActions } from "../../../../shared/CommonPageDetailsComponent/DetailsPageHeaderActions";

// Icons 
import Email from "@/public/assets/saleque-icons/Email";
import Call from "@/public/assets/saleque-icons/Call";
import Globe from "@/public/assets/saleque-icons/Globe";
import LocationPoint from "@/public/assets/saleque-icons/LocationPoint";
import ManyUser from "@/public/assets/saleque-icons/ManyUser";
import Dollar from "@/public/assets/saleque-icons/Dollar";
import OpenDeal from "@/public/assets/saleque-icons/OpenDeal";
import KanbanView from "@/public/assets/saleque-icons/KanbanView";
import Linkdin from "@/public/assets/saleque-icons/Linkdin";
import DotsThreeVertical from "@/public/assets/saleque-icons/DotsThreeVertical";

// Sidebar Card Components
import CompanyInfoCard from "../../../../shared/CommonPageDetailsComponent/SidebarCard/CompanyInfoCard";
import ContactInfoCard from "../../../../shared/CommonPageDetailsComponent/SidebarCard/ContactInfoCard";
import ProfileListCard from "../../../../shared/CommonPageDetailsComponent/SidebarCard/ProfileListCard";
import AIInsightsCard from "../../../../shared/CommonPageDetailsComponent/SidebarCard/AIInsightsCard";
import TagGroupCard from "../../../../shared/CommonPageDetailsComponent/SidebarCard/TagGroupCard";

// Tab Contents
import { ActivityTimeline } from "@/components/shared/CommonPageDetailsComponent/TabsComponent/ActivityTimeline";
import { AiInsightContent } from "@/components/shared/CommonPageDetailsComponent/TabsComponent/AiInsightContent";
import { NotesContent } from "@/components/shared/CommonPageDetailsComponent/TabsComponent/NotesContent";
import { DealsContent } from "@/components/shared/CommonPageDetailsComponent/TabsComponent/DealsContent";
import { TasksContent } from "@/components/shared/CommonPageDetailsComponent/TabsComponent/TasksContent";
import { ContactFieldData } from "@/components/shared/CommonPageDetailsComponent/types";

const getStatusColorClass = (status: Account["status"]) => {
  switch (status) {
    case "Champion": return "text-emerald-500 bg-emerald-500/10";
    case "Strategic": return "text-blue-500 bg-blue-500/10";
    case "Growth": return "text-amber-500 bg-amber-500/10";
    case "Seed": return "text-orange-500 bg-orange-500/10";
    default: return "text-muted-foreground bg-muted/10";
  }
};

interface TabContentRendererProps {
  activeTab: string;
  account: Account;
}

const TabContentRenderer = ({ activeTab, account }: TabContentRendererProps) => {
  // Normalize tab name for comparison (strip counts like "(2)")
  const baseTabName = activeTab.split(" (")[0];

  switch (baseTabName) {
    case "Overview":
      return <ActivityTimeline timeline={account.activityTimeline || []} />;
    case "AI Insights":
      return <AiInsightContent insights={account.aiInsights || []} />;
    case "Deals":
      return <DealsContent deals={[]} />; 
    case "Tasks":
      return <TasksContent tasks={[]} />; 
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

interface AccountDetailsComponentProps {
  account: Account;
}

const AccountDetailsComponent = ({ account }: AccountDetailsComponentProps) => {
  const tabs = [
    "Overview", 
    "AI Insights", 
    `Deals (${account.openDeals || 0})`, 
    `Tasks (${account.tasksCount || 0})`, 
    "Notes"
  ];

  const [activeTab, setActiveTab] = useState(tabs[0]);
  const [detailsOpen, setDetailsOpen] = useState(false);

  const headerStats = [{ label: "Last update", value: account.lastUpdates }];

  const headerSocialLinks = [
    { icon: <Linkdin width={18} height={18} />, href: "#" },
    { icon: <Linkdin width={18} height={18} />, href: "#" },
    { icon: <Linkdin width={18} height={18} />, href: "#" }
  ];

  const headerStatus = {
    label: account.status,
    className: getStatusColorClass(account.status)
  };

  const headerAvatar = {
    src: account.image || "/assets/marketing.jpg",
    alt: account.name
  };

  const headerSubtitle = (
    <>
      {account.industry} - <span className="text-foreground dark:text-white/80">{account.region}</span>
    </>
  );

  const iconProps = { width: 22, height: 22, color: "currentColor" };
  const companyStats = [
    { label: "Employees", value: account.size.toLocaleString(), icon: <ManyUser {...iconProps} /> },
    { label: "Annual Revenue", value: account.revenue || "N/A", icon: <Dollar {...iconProps} /> },
    { label: "Annual Revenue", value: account.revenue || "N/A", icon: <Dollar {...iconProps} /> }, 
    { label: "Pipeline Value", value: `$${(account.pipelineValue / 1000000).toFixed(2)}M`, icon: <KanbanView {...iconProps} /> },
    { label: "Open Deals", value: account.openDeals, icon: <OpenDeal {...iconProps} /> },
    { label: "Address", value: account.address || "N/A", icon: <LocationPoint {...iconProps} /> },
  ];

  const contactFields: ContactFieldData[] = [
    { label: "Email", value: account.email || "N/A", icon: <Email {...iconProps} /> },
    { label: "Phone", value: account.phone || "N/A", icon: <Call {...iconProps} /> },
    { label: "Website", value: account.website || "N/A", icon: <Globe {...iconProps} /> },
  ];

  const headerActions = (
    <DetailsPageHeaderActions 
      actions={[
        { 
          label: "Make Deal", 
          onClick: () => console.log("Make Deal clicked") 
        },
        { 
          icon: <DotsThreeVertical height={18} width={18} color="currentColor" />, 
          onClick: () => console.log("Options clicked") 
        }
      ]}
    />
  );

  return (
    <div className="flex flex-col min-h-screen bg-white dark:bg-[#000000] text-foreground dark:text-white transition-colors duration-300 pb-16">
      <DetailsHeader
        title={account.name}
        subtitle={headerSubtitle}
        avatar={headerAvatar}
        status={headerStatus}
        stats={headerStats}
        socialLinks={headerSocialLinks}
        actions={headerActions}
      />

      <DetailsTabs
        tabs={tabs}
        activeTab={activeTab}
        onTabChange={setActiveTab}
        rightSlot={
          <button
            type="button"
            onClick={() => setDetailsOpen(true)}
            aria-label="Open account details"
            className="flex items-center justify-center p-2.5 rounded-xl border border-border/50 dark:border-white/20 text-muted-foreground hover:text-foreground dark:hover:text-white hover:bg-muted dark:hover:bg-white/5 transition-all active:scale-95"
          >
            <PanelRightOpen className="w-4 h-4" />
          </button>
        }
      />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 px-8 mt-10 items-start">
        <div className="lg:col-span-7 min-w-0 flex flex-col h-full">
          <TabContentRenderer activeTab={activeTab} account={account} />
        </div>

        <DetailsSidebar
          className="lg:col-span-5 max-w-none"
          sheetTitle="Account Details"
          open={detailsOpen}
          onOpenChange={setDetailsOpen}
        >
          <CompanyInfoCard stats={companyStats} />
          
          <ContactInfoCard fields={contactFields} />

          {account.manager && (
            <ProfileListCard 
                title="Manager" 
                profiles={[account.manager]}
            />
          )}

          {account.keyContacts && (
            <ProfileListCard 
                title="Key Contacts" 
                profiles={account.keyContacts}
                onAddClick={() => console.log("Add contact clicked")}
            />
          )}

          <AIInsightsCard insights={account.aiInsights || []} />

          {account.tags && (
             <TagGroupCard title="Tags" tags={account.tags} />
          )}

          {account.marketSegments && (
             <TagGroupCard title="Market Segments" tags={account.marketSegments} />
          )}
        </DetailsSidebar>
      </div>
    </div>
  );
};

export default AccountDetailsComponent;
