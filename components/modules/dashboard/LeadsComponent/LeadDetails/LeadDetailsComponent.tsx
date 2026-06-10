"use client";

import React, { useState } from "react";
import { Lead } from "../LeadsDemoData";

// Reusable Components
import { DetailsHeader } from "../../../../shared/CommonPageDetailsComponent/DetailsHeader";
import { DetailsTabs } from "../../../../shared/CommonPageDetailsComponent/DetailsTabs";
import { DetailsSidebar } from "../../../../shared/CommonPageDetailsComponent/DetailsSidebar";
import { DetailsPageHeaderActions } from "../../../../shared/CommonPageDetailsComponent/DetailsPageHeaderActions";

import { PanelRightOpen } from "lucide-react";

import EmailContent from "./EmailContent";
import MediaContent from "./MediaContent";

// Icons for Contact Info
import Email from "@/public/assets/saleque-icons/Email";
import Call from "@/public/assets/saleque-icons/Call";
import Dollar from "@/public/assets/saleque-icons/Dollar";
import Source from "@/public/assets/saleque-icons/Source";


// Sidebar Card Components (Module-specific for now)
import ContactInfoCard from "../../../../shared/CommonPageDetailsComponent/SidebarCard/ContactInfoCard";
import AISuggestedActionsCard from "../../../../shared/CommonPageDetailsComponent/SidebarCard/AISuggestedActionsCard";
import AIInsightsCard from "../../../../shared/CommonPageDetailsComponent/SidebarCard/AIInsightsCard";
import EngagementMetricsCard from "./EngagementMetricsCard";


// Icons
import LinkdinSVGComponent from "@/public/assets/saleque-icons/Linkdin";
import DotsThreeVertical from "@/public/assets/saleque-icons/DotsThreeVertical";
import { ActivityTimeline } from "@/components/shared/CommonPageDetailsComponent/TabsComponent/ActivityTimeline";
import { AiInsightContent } from "@/components/shared/CommonPageDetailsComponent/TabsComponent/AiInsightContent";
import { NotesContent } from "@/components/shared/CommonPageDetailsComponent/TabsComponent/NotesContent";
import TagsCard from "@/components/shared/CommonPageDetailsComponent/SidebarCard/LeadTagsCard";
import { ContactFieldData } from "@/components/shared/CommonPageDetailsComponent/types";

// --- Helpers (Logic Placement Outside) ---

const TAB_NAMES = ["Overview", "AI Insights", "Email", "Media", "Notes"];

const getStatusColorClass = (status: Lead["status"]) => {
  switch (status) {
    case "Qualified": return "text-emerald-500 bg-emerald-500/10";
    case "Hot": return "text-red-500 bg-red-500/10";
    case "Warm": return "text-orange-400 bg-orange-400/10";
    case "Natural": return "text-amber-600 bg-amber-600/10";
    case "Cold": return "text-blue-500 bg-blue-500/10";
    default: return "text-muted-foreground bg-muted/10";
  }
};

// --- Sub-components (Composition Pattern) ---

interface TabContentRendererProps {
  activeTab: string;
  lead: Lead;
}

const TabContentRenderer = ({ activeTab, lead }: TabContentRendererProps) => {
  switch (activeTab) {
    case "Overview":
      return <ActivityTimeline timeline={lead.activityTimeline} />;
    case "AI Insights":
      return <AiInsightContent insights={lead.aiInsights} />;
    case "Email":
      return <EmailContent emails={lead.emails} />;
    case "Media":
      return <MediaContent media={lead.media} />;
    case "Notes":
      return <NotesContent notes={lead.notes} />;
    default:
      return (
        <div className="flex flex-col gap-6 h-full text-center py-20">
          <h2 className="text-lg font-bold text-foreground dark:text-white tracking-tight capitalize">{activeTab}</h2>
          <p className="text-muted-foreground italic">Tab content under development...</p>
        </div>
      );
  }
};

// --- Main Component ---

interface LeadDetailsComponentProps {
  lead: Lead;
}

const LeadDetailsComponent = ({ lead }: LeadDetailsComponentProps) => {
  const [activeTab, setActiveTab] = useState("Overview");
  const [detailsOpen, setDetailsOpen] = useState(false);

  const headerStats = [{ label: "Last update", value: lead.lastUpdate }];

  const headerSocialLinks = lead.linkedInUrl ? [
    { icon: <LinkdinSVGComponent width={18} height={18} />, href: lead.linkedInUrl }
  ] : [];

  const headerStatus = {
    label: lead.status,
    className: getStatusColorClass(lead.status)
  };

  const headerAvatar = {
    src: lead.image || "/assets/avatar.jpeg",
    alt: lead.name
  };

  const headerSubtitle = (
    <>
      {lead.title} at <span className="text-foreground dark:text-white/80">{lead.company}</span>
    </>
  );

  const iconProps = { width: 22, height: 22, color: "currentColor" };
  const contactFields: ContactFieldData[] = [
    { label: "Email", value: lead.email, icon: <Email {...iconProps} /> },
    { label: "Phone", value: lead.phone, icon: <Call {...iconProps} /> },
    { label: "Deal Potential", value: lead.dealPotential, icon: <Dollar {...iconProps} /> },
    { label: "Source", value: lead.source, icon: <Source {...iconProps} /> },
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
      {/* Header */}
      <DetailsHeader
        title={lead.name}
        subtitle={headerSubtitle}
        avatar={headerAvatar}
        status={headerStatus}
        stats={headerStats}
        socialLinks={headerSocialLinks}
        actions={headerActions}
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
            aria-label="Open insights & details"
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
          <TabContentRenderer activeTab={activeTab} lead={lead} />
        </div>

        {/* Right Column - Sidebar */}
        <DetailsSidebar
          className="lg:col-span-5 max-w-none"
          sheetTitle="Insights & Details"
          open={detailsOpen}
          onOpenChange={setDetailsOpen}
        >
          <ContactInfoCard fields={contactFields} />
          <AISuggestedActionsCard actions={lead.aiSuggestedActions} />
          <AIInsightsCard insights={lead.aiInsights} />
          <EngagementMetricsCard metrics={lead.engagementMetrics} />
          <TagsCard tags={lead.tags} />
        </DetailsSidebar>
      </div>
    </div>
  );
};

export default LeadDetailsComponent;
