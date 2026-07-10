"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { toast } from "sonner";
import type { Lead } from "@/lib/lead/types";

import { DetailsHeader } from "../../../../shared/CommonPageDetailsComponent/DetailsHeader";
import { DetailsTabs } from "../../../../shared/CommonPageDetailsComponent/DetailsTabs";
import { DetailsSidebar } from "../../../../shared/CommonPageDetailsComponent/DetailsSidebar";
import { DetailsPageHeaderActions } from "../../../../shared/CommonPageDetailsComponent/DetailsPageHeaderActions";

import { PanelRightOpen } from "lucide-react";

import EmailContent from "./EmailContent";
import { AttachmentsContent } from "@/components/shared/CommonPageDetailsComponent/TabsComponent/AttachmentsContent";

import Email from "@/public/assets/saleque-icons/Email";
import Call from "@/public/assets/saleque-icons/Call";
import Dollar from "@/public/assets/saleque-icons/Dollar";
import Source from "@/public/assets/saleque-icons/Source";

import ContactInfoCard from "../../../../shared/CommonPageDetailsComponent/SidebarCard/ContactInfoCard";
import AISuggestedActionsCard from "../../../../shared/CommonPageDetailsComponent/SidebarCard/AISuggestedActionsCard";
import AIInsightsCard from "../../../../shared/CommonPageDetailsComponent/SidebarCard/AIInsightsCard";
import EngagementMetricsCard from "./EngagementMetricsCard";

import LinkdinSVGComponent from "@/public/assets/saleque-icons/Linkdin";
import { ActivityTimeline } from "@/components/shared/CommonPageDetailsComponent/TabsComponent/ActivityTimeline";
import { AiInsightContent } from "@/components/shared/CommonPageDetailsComponent/TabsComponent/AiInsightContent";
import { NotesContent } from "@/components/shared/CommonPageDetailsComponent/TabsComponent/NotesContent";
import TagsCard from "@/components/shared/CommonPageDetailsComponent/SidebarCard/LeadTagsCard";
import LeadAccountCard from "./LeadAccountCard";
import { ContactFieldData } from "@/components/shared/CommonPageDetailsComponent/types";
import { LeadActionsDropdown } from "../LeadActionsDropdown";
import { EditLeadModal } from "../EditLeadModal/EditLeadModal";
import { getAccount } from "@/lib/account/api";
import type { Account } from "@/lib/account/types";
import { getCustomFieldValues } from "@/lib/custom-field/api";
import type { CustomFieldValue } from "@/lib/custom-field/types";
import CustomFieldValuesCard from "@/components/shared/CommonPageDetailsComponent/SidebarCard/CustomFieldValuesCard";
import { convertToDeal } from "@/lib/lead/api";
import { AddDealModal, type DealPrefill } from "@/components/modules/dashboard/DealsComponent/AddDealModal/AddDealModal";
import { usePermission } from "@/lib/permissions/usePermission";

const TAB_NAMES = ["Overview", "AI Insights", "Email", "Media", "Notes"];

// Tab <-> URL slug (?tab=ai-insights). Keeps the active tab across refreshes.
const tabToSlug = (tab: string) => tab.toLowerCase().replace(/\s+/g, "-");
const slugToTab = (slug: string | null): string =>
  TAB_NAMES.find((t) => tabToSlug(t) === slug) ?? "Overview";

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

interface TabContentRendererProps {
  activeTab: string;
  lead: Lead;
}

const TabContentRenderer = ({ activeTab, lead }: TabContentRendererProps) => {
  switch (activeTab) {
    case "Overview":
      return (
        <ActivityTimeline
          parentKind="lead"
          parentId={lead.id}
        />
      );
    case "AI Insights": return <AiInsightContent insights={lead.aiInsights} />;
    case "Email": return <EmailContent parentKind="lead" parentId={lead.id} />;
    case "Media": return <AttachmentsContent parentKind="lead" parentId={lead.id} />;
    case "Notes": return <NotesContent parentKind="lead" parentId={lead.id} />;
    default:
      return (
        <div className="flex flex-col gap-6 h-full text-center py-20">
          <h2 className="text-lg font-bold text-foreground dark:text-white tracking-tight capitalize">{activeTab}</h2>
          <p className="text-muted-foreground italic">Tab content under development...</p>
        </div>
      );
  }
};

interface LeadDetailsComponentProps {
  lead: Lead;
  onLeadUpdated: (updated: Lead) => void;
}

const LeadDetailsComponent = ({ lead, onLeadUpdated }: LeadDetailsComponentProps) => {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [activeTab, setActiveTab] = useState(() => slugToTab(searchParams.get("tab")));

  const handleTabChange = useCallback(
    (tab: string) => {
      setActiveTab(tab);
      const params = new URLSearchParams(searchParams.toString());
      params.set("tab", tabToSlug(tab));
      router.replace(`${pathname}?${params.toString()}`, { scroll: false });
    },
    [router, pathname, searchParams]
  );

  const [editingLead, setEditingLead] = useState<Lead | null>(null);
  const [account, setAccount] = useState<Account | null>(null);
  const [customFieldValues, setCustomFieldValues] = useState<CustomFieldValue[]>([]);
  const [detailsOpen, setDetailsOpen] = useState(false);
  const [dealModalOpen, setDealModalOpen] = useState(false);
  const [dealPrefill, setDealPrefill] = useState<DealPrefill | null>(null);
  const [makingDeal, setMakingDeal] = useState(false);
  const canCreateDeal = usePermission("create:deal");

  const handleMakeDeal = useCallback(async () => {
    if (makingDeal) return;
    setMakingDeal(true);
    try {
      const prefillRaw = await convertToDeal(lead.id);
      const prefill: DealPrefill = {
        // Use full_name as both the deal name and the contact name
        name: typeof prefillRaw.full_name === "string" ? prefillRaw.full_name : undefined,
        contactName: typeof prefillRaw.full_name === "string" ? prefillRaw.full_name : undefined,
        contactEmail: typeof prefillRaw.email === "string" ? prefillRaw.email : undefined,
        // deal_potential_cents → dollars string for the amount field
        amount: typeof prefillRaw.deal_potential_cents === "number" && prefillRaw.deal_potential_cents > 0
          ? String(prefillRaw.deal_potential_cents / 100)
          : undefined,
        // lead.accountId carries over to the deal
        accountId: lead.accountId ?? undefined,
      };
      setDealPrefill(prefill);
      setDealModalOpen(true);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to prepare deal");
    } finally {
      setMakingDeal(false);
    }
  }, [lead.id, lead.accountId, makingDeal]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (!lead.accountId) { setAccount(null); return; }
    getAccount(lead.accountId).then(setAccount).catch(() => {});
  }, [lead.accountId]);

  useEffect(() => {
    getCustomFieldValues("lead", lead.id).then(setCustomFieldValues).catch(() => {});
  }, [lead.id]);

  const headerStats = [{ label: "Last update", value: lead.lastUpdate }];

  const headerSocialLinks = lead.linkedInUrl ? [
    { icon: <LinkdinSVGComponent width={18} height={18} />, href: lead.linkedInUrl }
  ] : [];

  const headerStatus = {
    label: lead.status,
    className: getStatusColorClass(lead.status),
  };

  const iconProps = { width: 22, height: 22, color: "currentColor" };
  const contactFields: ContactFieldData[] = [
    { label: "Email", value: lead.email, icon: <Email {...iconProps} /> },
    { label: "Phone", value: lead.phone, icon: <Call {...iconProps} /> },
    { label: "Deal Potential", value: lead.dealPotential, icon: <Dollar {...iconProps} /> },
    { label: "Source", value: lead.source, icon: <Source {...iconProps} /> },
  ];

  const headerActions = (
    <div className="flex items-center gap-3">
      {canCreateDeal && (
        <DetailsPageHeaderActions
          actions={[
            {
              label: makingDeal ? "Preparing…" : "Make Deal",
              onClick: handleMakeDeal,
            },
          ]}
        />
      )}
      <LeadActionsDropdown
        lead={lead}
        onEdit={setEditingLead}
        onDeleted={() => router.push("/leads/list")}
        triggerClassName="p-2 text-muted-foreground hover:text-foreground dark:hover:text-white hover:bg-white/5 bg-transparent border border-border/50 dark:border-white/20 rounded-lg transition-all active:scale-95"
      />
    </div>
  );

  return (
    <div className="flex flex-col min-h-screen bg-white dark:bg-[#000000] text-foreground dark:text-white transition-colors duration-300 pb-16">
      <DetailsHeader
        title={lead.name}
        subtitle={
          <>
            {lead.title} at <span className="text-foreground dark:text-white/80">{lead.company}</span>
            {account && (
              <>
                {" · "}
                <Link
                  href={`/account/${account.id}`}
                  className="text-blue-500 hover:underline"
                >
                  {account.name}
                </Link>
              </>
            )}
          </>
        }
        initialsName={lead.name}
        status={headerStatus}
        stats={headerStats}
        socialLinks={headerSocialLinks}
        actions={headerActions}
      />

      {/* Tabs */}
      <DetailsTabs
        tabs={TAB_NAMES}
        activeTab={activeTab}
        onTabChange={handleTabChange}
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

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 px-8 mt-10 items-start">
        <div className="lg:col-span-7 min-w-0 flex flex-col h-full">
          <TabContentRenderer
            activeTab={activeTab}
            lead={lead}
          />
        </div>

        {/* Right Column - Sidebar */}
        <DetailsSidebar
          className="lg:col-span-5 max-w-none"
          sheetTitle="Insights & Details"
          open={detailsOpen}
          onOpenChange={setDetailsOpen}
        >
          <ContactInfoCard fields={contactFields} />
          <LeadAccountCard leadId={lead.id} account={account} onAccountChanged={onLeadUpdated} />
          <AISuggestedActionsCard actions={lead.aiSuggestedActions} />
          <AIInsightsCard insights={lead.aiInsights} />
          <EngagementMetricsCard metrics={lead.engagementMetrics} />
          <TagsCard tags={lead.tags} />
          <CustomFieldValuesCard values={customFieldValues} />
        </DetailsSidebar>
      </div>

      <EditLeadModal
        lead={editingLead}
        onClose={() => setEditingLead(null)}
        onSuccess={() => {
          setEditingLead(null);
          // reload fresh lead data
          window.location.reload();
        }}
      />

      {canCreateDeal && (
        <AddDealModal
          controlledOpen={dealModalOpen}
          onControlledOpenChange={(open) => {
            setDealModalOpen(open);
            if (!open) setDealPrefill(null);
          }}
          prefill={dealPrefill}
          showDropdown={false}
          onSuccess={(dealId) => {
            toast.success("Deal created");
            setDealModalOpen(false);
            setDealPrefill(null);
            router.push(`/deals/${dealId}`);
          }}
        >
          {/* Hidden trigger — modal is opened programmatically via controlledOpen */}
          <span aria-hidden="true" />
        </AddDealModal>
      )}
    </div>
  );
};

export default LeadDetailsComponent;
