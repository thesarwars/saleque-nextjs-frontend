"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import type { Account } from "@/lib/account/types";
import type { Lead } from "@/lib/lead/types";
import type { Deal } from "@/lib/deal/types";
import type { Activity } from "@/components/shared/CommonPageDetailsComponent/types";
import type { CustomFieldValue } from "@/lib/custom-field/types";
import { deleteAccount, getAccountContacts, getAccountDeals } from "@/lib/account/api";
import { getCustomFieldValues } from "@/lib/custom-field/api";
import { listActivities } from "@/lib/activity/api";
import { EditAccountModal } from "../EditAccountModal/EditAccountModal";
import DeleteConfirmationModal from "@/components/shared/CommonPageComponent/DeleteConfirmationModal";
import { usePermission } from "@/lib/permissions/usePermission";

// Reusable Components
import { DetailsHeader } from "../../../../shared/CommonPageDetailsComponent/DetailsHeader";
import { DetailsTabs } from "../../../../shared/CommonPageDetailsComponent/DetailsTabs";
import { DetailsSidebar } from "../../../../shared/CommonPageDetailsComponent/DetailsSidebar";
import { DetailsPageHeaderActions } from "../../../../shared/CommonPageDetailsComponent/DetailsPageHeaderActions";
import { PanelRightOpen } from "lucide-react";

// Icons
import Email from "@/public/assets/saleque-icons/Email";
import Call from "@/public/assets/saleque-icons/Call";
import Globe from "@/public/assets/saleque-icons/Globe";
import LocationPoint from "@/public/assets/saleque-icons/LocationPoint";
import ManyUser from "@/public/assets/saleque-icons/ManyUser";
import Dollar from "@/public/assets/saleque-icons/Dollar";
import OpenDeal from "@/public/assets/saleque-icons/OpenDeal";
import KanbanView from "@/public/assets/saleque-icons/KanbanView";

// Sidebar Card Components
import CompanyInfoCard from "../../../../shared/CommonPageDetailsComponent/SidebarCard/CompanyInfoCard";
import ContactInfoCard from "../../../../shared/CommonPageDetailsComponent/SidebarCard/ContactInfoCard";
import TagGroupCard from "../../../../shared/CommonPageDetailsComponent/SidebarCard/TagGroupCard";
import CustomFieldValuesCard from "../../../../shared/CommonPageDetailsComponent/SidebarCard/CustomFieldValuesCard";

// Tab Contents
import { ActivityTimeline } from "@/components/shared/CommonPageDetailsComponent/TabsComponent/ActivityTimeline";
import { AiInsightContent } from "@/components/shared/CommonPageDetailsComponent/TabsComponent/AiInsightContent";
import { NotesContent } from "@/components/shared/CommonPageDetailsComponent/TabsComponent/NotesContent";
import { DealsContent } from "@/components/shared/CommonPageDetailsComponent/TabsComponent/DealsContent";
import { AccountContactsContent } from "./AccountContactsContent";
import { MediaContent } from "../../LeadsComponent/LeadDetails/MediaContent";
import ManagerCard from "./ManagerCard";
import KeyContactsCard from "./KeyContactsCard";
import { ContactFieldData } from "@/components/shared/CommonPageDetailsComponent/types";
import { AddDealModal } from "@/components/modules/dashboard/DealsComponent/AddDealModal/AddDealModal";

const getStatusColorClass = (status: string) => {
  switch (status) {
    case "Champion": return "text-emerald-500 bg-emerald-500/10";
    case "Strategic": return "text-blue-500 bg-blue-500/10";
    case "Growth": return "text-amber-500 bg-amber-500/10";
    case "Seed": return "text-orange-500 bg-orange-500/10";
    default: return "text-muted-foreground bg-muted/10";
  }
};

const formatRevenue = (cents: number | null) => {
  if (cents == null) return "N/A";
  const dollars = cents / 100;
  if (dollars >= 1_000_000) return `$${(dollars / 1_000_000).toFixed(1)}M`;
  if (dollars >= 1_000) return `$${(dollars / 1_000).toFixed(0)}k`;
  return `$${dollars.toLocaleString()}`;
};

interface TabContentRendererProps {
  activeTab: string;
  account: Account;
  contacts: Lead[];
  deals: Deal[];
  activities: Activity[];
  onContactsChanged: () => void;
  onActivityAdded: () => void;
  onDealsChanged: () => void;
}

const TabContentRenderer = ({
  activeTab,
  account,
  contacts,
  deals,
  activities,
  onContactsChanged,
  onActivityAdded,
  onDealsChanged,
}: TabContentRendererProps) => {
  // Normalize tab name for comparison (strip counts like "(2)")
  const baseTabName = activeTab.split(" (")[0];

  switch (baseTabName) {
    case "Overview":
      return (
        <ActivityTimeline
          timeline={activities}
          parentKind="account"
          parentId={account.id}
          onActivityAdded={onActivityAdded}
        />
      );
    case "AI Insights":
      return <AiInsightContent insights={[]} />;
    case "Deals":
      return (
        <DealsContent
          deals={deals}
          onAddDeal={onDealsChanged}
        />
      );
    case "Contacts":
      return (
        <AccountContactsContent
          accountId={account.id}
          contacts={contacts}
          onContactsChanged={onContactsChanged}
        />
      );
    case "Notes":
      return <NotesContent notes={[]} />;
    case "Media":
      return <MediaContent media={[]} />;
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
  onAccountUpdated?: () => void;
}

const AccountDetailsComponent = ({ account, onAccountUpdated }: AccountDetailsComponentProps) => {
  const router = useRouter();
  const [contacts, setContacts] = useState<Lead[]>([]);
  const [deals, setDeals] = useState<Deal[]>([]);
  const [activities, setActivities] = useState<Activity[]>([]);
  const [customFieldValues, setCustomFieldValues] = useState<CustomFieldValue[]>([]);
  const [detailsOpen, setDetailsOpen] = useState(false);
  const [contactsVersion, setContactsVersion] = useState(0);
  const [activitiesVersion, setActivitiesVersion] = useState(0);
  const [dealsVersion, setDealsVersion] = useState(0);
  const [addDealOpen, setAddDealOpen] = useState(false);
  const [editing, setEditing] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const canUpdate = usePermission("update:account:workspace");
  const canDelete = usePermission("delete:account:workspace");
  const canCreateDeal = usePermission("create:deal");

  useEffect(() => {
    getAccountContacts(account.id)
      .then((res) => setContacts(res.items))
      .catch(() => {});
  }, [account.id, contactsVersion]);

  useEffect(() => {
    getAccountDeals(account.id)
      .then((res) => setDeals(res.items))
      .catch(() => {});
  }, [account.id, dealsVersion]);

  useEffect(() => {
    listActivities("account", account.id)
      .then((res) => setActivities(res.items))
      .catch(() => {});
  }, [account.id, activitiesVersion]);

  useEffect(() => {
    getCustomFieldValues("account", account.id)
      .then(setCustomFieldValues)
      .catch(() => {});
  }, [account.id]);

  const tabs = [
    "Overview",
    "AI Insights",
    `Deals (${account.openDeals || 0})`,
    `Contacts (${contacts.length})`,
    "Notes",
    "Media",
  ];

  // Track the base tab name so live count changes (e.g. "Contacts (2)" -> "(3)") keep the selection
  const [activeTab, setActiveTab] = useState("Overview");
  const activeTabFull = tabs.find((t) => t.split(" (")[0] === activeTab) ?? activeTab;

  const headerStats = [
    { label: "Revenue", value: formatRevenue(account.revenueCents) },
    { label: "Last update", value: account.lastUpdate },
  ];

  const headerStatus = {
    label: account.status,
    className: getStatusColorClass(account.status),
  };

  const headerSubtitle = (
    <>
      {account.industry || "—"}
      {account.region && (
        <>
          {" - "}
          <span className="text-foreground dark:text-white/80">{account.region}</span>
        </>
      )}
    </>
  );

  const iconProps = { width: 22, height: 22, color: "currentColor" };
  const companyStats = [
    { label: "Employees", value: account.sizeEmployees?.toLocaleString() ?? "N/A", icon: <ManyUser {...iconProps} /> },
    { label: "Annual Revenue", value: formatRevenue(account.revenueCents), icon: <Dollar {...iconProps} /> },
    { label: "Pipeline Value", value: formatRevenue(account.pipelineValue * 100), icon: <KanbanView {...iconProps} /> },
    { label: "Open Deals", value: account.openDeals, icon: <OpenDeal {...iconProps} /> },
    { label: "Address", value: account.address || "N/A", icon: <LocationPoint {...iconProps} /> },
  ];

  const contactFields: ContactFieldData[] = [
    { label: "Email", value: account.email || "N/A", icon: <Email {...iconProps} /> },
    { label: "Phone", value: account.phone || "N/A", icon: <Call {...iconProps} /> },
    { label: "Website", value: account.website || "N/A", icon: <Globe {...iconProps} /> },
  ];

  const handleDelete = async () => {
    try {
      await deleteAccount(account.id);
      toast.success("Account deleted");
      router.push("/accounts/list");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to delete account");
    }
  };

  const headerActions = (canUpdate || canDelete) ? (
    <DetailsPageHeaderActions
      actions={[
        ...(canUpdate
          ? [{ label: "Edit", onClick: () => setEditing(true) }]
          : []),
        ...(canDelete
          ? [{
              label: "Delete",
              onClick: () => setDeleteOpen(true),
              className: "text-red-500 hover:text-red-600 dark:text-red-400",
            }]
          : []),
      ]}
    />
  ) : null;

  // "Add Deal" from within the Deals tab opens the same modal
  const handleDealsChanged = () => {
    setAddDealOpen(true);
  };

  const handleDealModalOpenChange = (isOpen: boolean) => {
    setAddDealOpen(isOpen);
    if (!isOpen) setDealsVersion((v) => v + 1);
  };

  return (
    <div className="flex flex-col min-h-screen bg-white dark:bg-[#000000] text-foreground dark:text-white transition-colors duration-300 pb-16">
      <DetailsHeader
        title={account.name}
        subtitle={headerSubtitle}
        initialsName={account.name}
        status={headerStatus}
        stats={headerStats}
        actions={headerActions}
      />

      <DetailsTabs
        tabs={tabs}
        activeTab={activeTabFull}
        onTabChange={(t) => setActiveTab(t.split(" (")[0])}
        rightSlot={
          <div className="flex items-center gap-2">
            {canCreateDeal && (
              <AddDealModal
                defaultAccountId={account.id}
                label="Add Deal"
                showDropdown={false}
                controlledOpen={addDealOpen}
                onControlledOpenChange={handleDealModalOpenChange}
                onSuccess={() => setDealsVersion((v) => v + 1)}
              />
            )}
            <button
              type="button"
              onClick={() => setDetailsOpen(true)}
              aria-label="Open insights & details"
              className="flex items-center justify-center p-2.5 rounded-xl border border-border/50 dark:border-white/20 text-muted-foreground hover:text-foreground dark:hover:text-white hover:bg-muted dark:hover:bg-white/5 transition-all active:scale-95"
            >
              <PanelRightOpen className="w-4 h-4" />
            </button>
          </div>
        }
      />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 px-8 mt-10 items-start">
        <div className="lg:col-span-7 min-w-0 flex flex-col h-full">
          <TabContentRenderer
            activeTab={activeTab}
            account={account}
            contacts={contacts}
            deals={deals}
            activities={activities}
            onContactsChanged={() => setContactsVersion((v) => v + 1)}
            onActivityAdded={() => setActivitiesVersion((v) => v + 1)}
            onDealsChanged={handleDealsChanged}
          />
        </div>

        <DetailsSidebar
          className="lg:col-span-5 max-w-none"
          sheetTitle="Insights & Details"
          open={detailsOpen}
          onOpenChange={setDetailsOpen}
        >
          <CompanyInfoCard stats={companyStats} />
          <ContactInfoCard fields={contactFields} />
          <ManagerCard managerUserId={account.manager_user_id} />
          <KeyContactsCard contacts={contacts} />
          {account.tags.length > 0 && (
            <TagGroupCard title="Tags" tags={account.tags} />
          )}
          <CustomFieldValuesCard values={customFieldValues} />
        </DetailsSidebar>
      </div>

      <EditAccountModal
        account={editing ? account : null}
        onClose={() => setEditing(false)}
        onSuccess={() => {
          setEditing(false);
          onAccountUpdated?.();
        }}
      />

      <DeleteConfirmationModal
        isOpen={deleteOpen}
        onClose={() => setDeleteOpen(false)}
        onConfirm={() => {
          setDeleteOpen(false);
          handleDelete();
        }}
        message={`Are you sure you want to delete "${account.name}"? Linked leads will be unlinked.`}
      />

    </div>
  );
};

export default AccountDetailsComponent;
