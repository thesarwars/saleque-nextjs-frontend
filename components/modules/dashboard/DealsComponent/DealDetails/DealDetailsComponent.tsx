"use client";

import React, { useCallback, useEffect, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { PanelRightOpen } from "lucide-react";
import { toast } from "sonner";
import type { Deal, AiInsightApi } from "@/lib/deal/types";
import { DealConflict } from "@/lib/deal/types";
import { updateDeal } from "@/lib/deal/api";
import { listPipelines } from "@/lib/pipeline/api";
import type { PipelineStatus } from "@/lib/pipeline/types";
import { cn } from "@/lib/utils";
import { usePermission } from "@/lib/permissions/usePermission";
import { WinLoseModal } from "./WinLoseModal";
import type { WinLoseMode } from "./WinLoseModal";

// Shared layout components
import { DetailsHeader } from "../../../../shared/CommonPageDetailsComponent/DetailsHeader";
import { DetailsTabs } from "../../../../shared/CommonPageDetailsComponent/DetailsTabs";
import { DetailsSidebar } from "../../../../shared/CommonPageDetailsComponent/DetailsSidebar";
import { DetailsPageHeaderActions } from "../../../../shared/CommonPageDetailsComponent/DetailsPageHeaderActions";

// Sidebar Cards
import DealOverviewCard from "../../../../shared/CommonPageDetailsComponent/SidebarCard/DealOverviewCard";
import AIInsightsCard from "../../../../shared/CommonPageDetailsComponent/SidebarCard/AIInsightsCard";
import AISuggestedActionsCard from "../../../../shared/CommonPageDetailsComponent/SidebarCard/AISuggestedActionsCard";
import TagGroupCard from "../../../../shared/CommonPageDetailsComponent/SidebarCard/TagGroupCard";
import DealHealthCard from "./DealHealthCard";

// Tab content components
import { ActivityTimeline } from "@/components/shared/CommonPageDetailsComponent/TabsComponent/ActivityTimeline";
import { AiInsightContent } from "@/components/shared/CommonPageDetailsComponent/TabsComponent/AiInsightContent";
import { NotesContent } from "@/components/shared/CommonPageDetailsComponent/TabsComponent/NotesContent";
import { TasksContent } from "@/components/shared/CommonPageDetailsComponent/TabsComponent/TasksContent";
import { AttachmentsContent } from "@/components/shared/CommonPageDetailsComponent/TabsComponent/AttachmentsContent";

// Icons
import Source from "@/public/assets/saleque-icons/Source";
import CalendarNew from "@/public/assets/saleque-icons/CalendarNew";
import Activity from "@/public/assets/saleque-icons/Activity";
import Warning from "@/public/assets/saleque-icons/Warning";
import KanbanView from "@/public/assets/saleque-icons/KanbanView";
import DotsThreeVertical from "@/public/assets/saleque-icons/DotsThreeVertical";

// Types
import type { Activity as ActivityUI, Insight } from "@/components/shared/CommonPageDetailsComponent/types";
import { listActivities } from "@/lib/activity/api";

// ─── Helpers ──────────────────────────────────────────────────────────────────

const TAB_NAMES = ["Overview", "AI Insights", "Notes", "Media", "Tasks"] as const;
type TabName = (typeof TAB_NAMES)[number];

// Tab <-> URL slug (?tab=ai-insights). Keeps the active tab across refreshes.
const tabToSlug = (tab: string) => tab.toLowerCase().replace(/\s+/g, "-");
const slugToTab = (slug: string | null): TabName =>
  TAB_NAMES.find((t) => tabToSlug(t) === slug) ?? "Overview";

/** Map a stage name to a Tailwind colour pair. */
function getStageBadgeClass(stageName: string): string {
  const n = stageName.toLowerCase();
  if (n.includes("won")) return "text-emerald-500 bg-emerald-500/10";
  if (n.includes("lost")) return "text-red-500 bg-red-500/10";
  if (n.includes("negot")) return "text-amber-500 bg-amber-500/10";
  if (n.includes("proposal")) return "text-blue-500 bg-blue-500/10";
  if (n.includes("qualif")) return "text-orange-500 bg-orange-500/10";
  return "text-muted-foreground bg-muted/10";
}

/** Map priority string to a colour pair. */
function getPriorityBadgeClass(priority: string): string {
  switch (priority.toLowerCase()) {
    case "high": return "text-red-500 bg-red-500/10";
    case "medium": return "text-amber-500 bg-amber-500/10";
    case "low": return "text-blue-500 bg-blue-500/10";
    default: return "text-muted-foreground bg-muted/10";
  }
}

/** Returns true if a "YYYY-MM-DD" close date is in the past. */
function isOverdue(closeDate: string | null): boolean {
  if (!closeDate) return false;
  return new Date(closeDate) < new Date(new Date().toDateString());
}

/** Format a "YYYY-MM-DD" date for human display, or return a fallback. */
function fmtDate(iso: string | null, fallback = "—"): string {
  if (!iso) return fallback;
  return new Date(iso).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

/**
 * Convert stored ai_insights to the shared Insight[] shape used by
 * AIInsightsCard / AiInsightContent.  Entries that carry recognised fields
 * are mapped; the rest are skipped so we never crash on unknown shapes.
 */
function toInsights(aiInsights: AiInsightApi[]): Insight[] {
  return aiInsights
    .filter((ins) => {
      const r = ins as Record<string, unknown>;
      return typeof r["title"] === "string" || typeof r["content"] === "string";
    })
    .map((ins, idx) => {
      const r = ins as Record<string, unknown>;
      return {
        id: ins.id ?? String(idx),
        title: (r["title"] as string | undefined) ?? "AI Insight",
        description: (r["description"] as string | undefined) ?? (r["content"] as string | undefined) ?? "",
        confidence:
          typeof r["confidence"] === "number"
            ? (r["confidence"] as number)
            : 0,
        type: (r["type"] as Insight["type"] | undefined) ?? "neutral",
      };
    });
}

// ─── Inline Edit Drawer ───────────────────────────────────────────────────────

type EditField = "amount" | "close_date";

interface InlineEditDrawerProps {
  deal: Deal;
  field: EditField | null;
  onClose: () => void;
  onSaved: (updated: Deal) => void;
}

const InlineEditDrawer = ({ deal, field, onClose, onSaved }: InlineEditDrawerProps) => {
  // Derive the initial value from props when the drawer opens (no effect needed).
  const initialValue =
    field === "amount"
      ? String(deal.amount)
      : field === "close_date"
      ? (deal.closeDate ?? "")
      : "";

  const [value, setValue] = useState<string>(initialValue);
  const [saving, setSaving] = useState(false);

  if (!field) return null;

  const handleSave = async () => {
    setSaving(true);
    try {
      const payload =
        field === "amount"
          ? { amount_cents: Math.round(parseFloat(value) * 100) }
          : { close_date: value || null };

      const updated = await updateDeal(deal.id, payload, deal.updatedAt);
      toast.success(field === "amount" ? "Amount updated" : "Close date updated");
      onSaved(updated);
      onClose();
    } catch (err) {
      if (err instanceof DealConflict) {
        toast.error("This deal was modified by someone else. Please refresh and try again.");
      } else {
        toast.error(err instanceof Error ? err.message : "Failed to save changes");
      }
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/50 backdrop-blur-sm">
      <div className="bg-white dark:bg-[#111111] border border-border/50 dark:border-white/10 rounded-2xl shadow-2xl p-6 w-full max-w-sm mx-4">
        <h3 className="text-base font-bold text-foreground dark:text-white mb-4">
          {field === "amount" ? "Edit Amount" : "Edit Close Date"}
        </h3>
        {field === "amount" ? (
          <div className="flex items-center gap-2 mb-4">
            <span className="text-muted-foreground font-bold">$</span>
            <input
              type="number"
              min={0}
              step="0.01"
              value={value}
              onChange={(e) => setValue(e.target.value)}
              className="w-full bg-transparent border-b border-border dark:border-white/20 text-foreground dark:text-white text-lg font-bold outline-none py-1"
              autoFocus
            />
          </div>
        ) : (
          <input
            type="date"
            value={value}
            onChange={(e) => setValue(e.target.value)}
            className="w-full mb-4 bg-transparent border-b border-border dark:border-white/20 text-foreground dark:text-white text-lg font-bold outline-none py-1"
            autoFocus
          />
        )}
        <div className="flex items-center gap-3 justify-end">
          <button
            type="button"
            onClick={onClose}
            disabled={saving}
            className="px-4 py-2 text-xs font-bold text-muted-foreground hover:text-foreground dark:hover:text-white border border-border/50 dark:border-white/20 rounded-lg hover:bg-white/5 transition-all"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={handleSave}
            disabled={saving}
            className="px-4 py-2 text-xs font-bold text-white bg-blue-500 hover:bg-blue-600 rounded-lg transition-all disabled:opacity-50"
          >
            {saving ? "Saving…" : "Save"}
          </button>
        </div>
      </div>
    </div>
  );
};

// ─── Tab content renderer ─────────────────────────────────────────────────────

interface TabContentRendererProps {
  activeTab: TabName;
  deal: Deal;
  activities: ActivityUI[];
  onActivityAdded: () => void;
}

const TabContentRenderer = ({
  activeTab,
  deal,
  activities,
  onActivityAdded,
}: TabContentRendererProps) => {
  const insights = toInsights(deal.aiInsights);

  switch (activeTab) {
    case "Overview":
      return (
        <ActivityTimeline
          timeline={activities}
          parentKind="deal"
          parentId={deal.id}
          onActivityAdded={onActivityAdded}
        />
      );
    case "AI Insights":
      return <AiInsightContent insights={insights} />;
    case "Notes":
      return <NotesContent notes={[]} />;
    case "Media":
      return <AttachmentsContent parentKind="deal" parentId={deal.id} />;
    case "Tasks":
      // lib/task does not exist yet — render empty state per STORY-030 guidance.
      // TODO (T-task): wire to listTasks({ parent_kind: 'deal', parent_id: deal.id })
      // once lib/task/api.ts is available.
      return <TasksContent tasks={[]} />;
    default:
      return (
        <div className="flex flex-col gap-6 h-full text-center py-20">
          <p className="text-muted-foreground italic">Tab content under development…</p>
        </div>
      );
  }
};

// ─── Main component ───────────────────────────────────────────────────────────

interface DealDetailsComponentProps {
  deal: Deal;
  onDealUpdated?: (updated: Deal) => void;
}

const DealDetailsComponent = ({
  deal: initialDeal,
  onDealUpdated,
}: DealDetailsComponentProps) => {
  // `editedDeal` overrides `initialDeal` after a successful inline save.
  // When the parent re-fetches and passes a new `initialDeal`, `editedDeal`
  // is cleared so the fresh server value wins.
  const [editedDeal, setEditedDeal] = useState<Deal | null>(null);
  const deal = editedDeal ?? initialDeal;

  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [activeTab, setActiveTab] = useState<TabName>(() => slugToTab(searchParams.get("tab")));

  const handleTabChange = useCallback(
    (tab: string) => {
      const next = tab as TabName;
      setActiveTab(next);
      const params = new URLSearchParams(searchParams.toString());
      params.set("tab", tabToSlug(next));
      router.replace(`${pathname}?${params.toString()}`, { scroll: false });
    },
    [router, pathname, searchParams]
  );
  const [detailsOpen, setDetailsOpen] = useState(false);
  const [editField, setEditField] = useState<EditField | null>(null);
  const [activities, setActivities] = useState<ActivityUI[]>([]);
  const [activitiesVersion, setActivitiesVersion] = useState(0);
  // Win/Lose modal state (T10 / STORY-031)
  const [winLoseMode, setWinLoseMode] = useState<WinLoseMode | null>(null);
  // Deal pipeline stages keyed by id — used to render the human-readable
  // stage name (e.g. "Closed Won") instead of the raw stage UUID in the header.
  const [stagesById, setStagesById] = useState<Record<string, PipelineStatus>>({});

  useEffect(() => {
    listPipelines("deal")
      .then((pipelines) => {
        const map: Record<string, PipelineStatus> = {};
        for (const p of pipelines) {
          for (const s of p.statuses) map[s.id] = s;
        }
        setStagesById(map);
      })
      .catch(() => {
        // non-fatal — header falls back to the stage id
      });
  }, []);

  // Permission: "update:deal:workspace" — mirrors update:account:workspace pattern.
  // Managers hold this permission; regular members lose it after terminal.
  const canUpdate = usePermission("update:deal:workspace");

  // A deal is in a terminal stage once closedAt is set (set by backend on win/lose).
  const isTerminal = deal.closedAt !== null;

  // Load activities for this deal
  useEffect(() => {
    listActivities("deal", deal.id)
      .then((res) => setActivities(res.items))
      .catch(() => {});
  }, [deal.id, activitiesVersion]);

  const handleSaved = (updated: Deal) => {
    setEditedDeal(updated);
    onDealUpdated?.(updated);
  };

  // ── Header ──

  const overdue = isOverdue(deal.closeDate);

  // Resolve the current stage to its human-readable name; fall back to the id
  // until the pipeline stages have loaded (or if the stage can't be found).
  const currentStage = stagesById[deal.stageId];
  const stageLabel = currentStage?.name ?? deal.stageId;

  const headerStatus = deal.stageId
    ? {
        label: stageLabel,
        className: getStageBadgeClass(stageLabel),
      }
    : undefined;

  const headerSubtitle = (
    <div className="flex flex-wrap items-center gap-2">
      {deal.accountId && (
        <>
          <span className="text-muted-foreground text-xs">Account: {deal.accountId}</span>
          <span className="text-muted-foreground/30">•</span>
        </>
      )}
      {deal.contactName && (
        <>
          <span className="text-muted-foreground text-xs">{deal.contactName}</span>
          <span className="text-muted-foreground/30">•</span>
        </>
      )}
      <span className={cn("text-[10px] font-bold px-1.5 py-0.5 rounded", getPriorityBadgeClass(deal.priority))}>
        {deal.priority} Priority
      </span>
    </div>
  );

  const headerStats = [
    {
      label: "Amount",
      value: `$${deal.amount.toLocaleString()}`,
    },
    {
      label: "Win Probability",
      value: deal.winProbability !== null ? `${deal.winProbability}%` : "—",
    },
    {
      label: "Close Date",
      value: deal.closeDate
        ? `${fmtDate(deal.closeDate)}${overdue ? " ⚠ Overdue" : ""}`
        : "—",
    },
  ];

  const iconProps = { width: 22, height: 22, color: "currentColor" };

  // ── Sidebar overview data ──

  const overviewData = {
    owner: { name: deal.ownerUserId },
    source: deal.source ?? "—",
    createdDate: fmtDate(deal.createdAt),
    lastActivity: deal.lastUpdate,
    closeDate: {
      date: fmtDate(deal.closeDate, "—"),
      status: overdue ? "Overdue" : undefined,
      isOverdue: overdue,
    },
    pipeline: deal.pipelineId,
  };

  const overviewIcons = {
    source: <Source {...iconProps} />,
    createdDate: <CalendarNew {...iconProps} />,
    lastActivity: <Activity {...iconProps} />,
    closeDate: <Warning {...iconProps} />,
    pipeline: <KanbanView {...iconProps} />,
  };

  const insights = toInsights(deal.aiInsights);

  // ── AI regenerate stub (STORY-030 / EPIC-12) ──
  // The "Regenerate" button is RBAC-gated: only managers with update permission
  // see it. Live compute is EPIC-12; for now it is a no-op that shows a toast.
  // TODO (EPIC-12): call the AI regeneration endpoint here.
  const handleRegenerate = canUpdate
    ? () => {
        toast.info("AI regeneration is coming soon (EPIC-12).", { duration: 4000 });
      }
    : undefined;

  // ── Header actions (T10 / STORY-031) ──
  // Edit actions are hidden for non-managers once the deal is in a terminal stage.
  // canUpdate mirrors the `update:account:workspace` pattern in AccountDetailsComponent.
  const showEditActions = canUpdate || !isTerminal;

  const headerActions = (
    <div className="flex items-center gap-3">
      {/* Win / Lose CTA group — hidden once terminal or when user cannot update */}
      {!isTerminal && canUpdate && (
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setWinLoseMode("win")}
            className="px-4 py-2 text-xs font-bold text-white bg-emerald-500 hover:bg-emerald-600 rounded-lg transition-all active:scale-95"
          >
            Win
          </button>
          <button
            type="button"
            onClick={() => setWinLoseMode("lose")}
            className="px-4 py-2 text-xs font-bold text-white bg-red-500 hover:bg-red-600 rounded-lg transition-all active:scale-95"
          >
            Lose
          </button>
        </div>
      )}

      {/* Inline-edit and overflow actions — hidden for non-managers on terminal deals */}
      {showEditActions && (
        <DetailsPageHeaderActions
          actions={[
            {
              label: "Edit Amount",
              onClick: () => setEditField("amount"),
            },
            {
              label: "Edit Close Date",
              onClick: () => setEditField("close_date"),
            },
            {
              icon: <DotsThreeVertical height={18} width={18} color="currentColor" />,
              onClick: () => {},
            },
          ]}
        />
      )}
    </div>
  );

  return (
    <div className="flex flex-col min-h-screen bg-white dark:bg-[#000000] text-foreground dark:text-white transition-colors duration-300 pb-16">
      {/* ── Header ── */}
      <DetailsHeader
        title={deal.name}
        subtitle={headerSubtitle}
        initialsName={deal.name}
        status={headerStatus}
        stats={headerStats}
        actions={headerActions}
      />

      {/* ── Tabs ── */}
      <DetailsTabs
        tabs={TAB_NAMES as unknown as string[]}
        activeTab={activeTab}
        onTabChange={handleTabChange}
        rightSlot={
          <button
            type="button"
            onClick={() => setDetailsOpen(true)}
            aria-label="Open deal details panel"
            className="flex items-center justify-center p-2.5 rounded-xl border border-border/50 dark:border-white/20 text-muted-foreground hover:text-foreground dark:hover:text-white hover:bg-muted dark:hover:bg-white/5 transition-all active:scale-95"
          >
            <PanelRightOpen className="w-4 h-4" />
          </button>
        }
      />

      {/* ── Main grid ── */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 px-8 mt-10 items-start">
        {/* Tab content */}
        <div className="lg:col-span-7 min-w-0 flex flex-col h-full">
          <TabContentRenderer
            activeTab={activeTab}
            deal={deal}
            activities={activities}
            onActivityAdded={() => setActivitiesVersion((v) => v + 1)}
          />
        </div>

        {/* Sidebar */}
        <DetailsSidebar
          className="lg:col-span-5 max-w-none"
          sheetTitle="Deal Details"
          open={detailsOpen}
          onOpenChange={setDetailsOpen}
        >
          <DealOverviewCard data={overviewData} icons={overviewIcons} />

          <DealHealthCard aiInsights={deal.aiInsights} />

          {/* AI Insights — stored values only; regenerate stub visible to managers (STORY-030 / EPIC-12) */}
          <AIInsightsCard insights={insights} onRegenerate={handleRegenerate} />

          {/* AI Suggested Actions — stored only; regenerate stub visible to managers (STORY-030 / EPIC-12) */}
          <AISuggestedActionsCard actions={[]} onRegenerate={handleRegenerate} />

          {/* Tags — real deal tags */}
          <TagGroupCard title="Tags" tags={deal.tags} />
        </DetailsSidebar>
      </div>

      {/* ── Inline Edit Drawer ── */}
      <InlineEditDrawer
        deal={deal}
        field={editField}
        onClose={() => setEditField(null)}
        onSaved={handleSaved}
      />

      {/* ── Win / Lose Modal (T10 / STORY-031) ── */}
      <WinLoseModal
        mode={winLoseMode}
        deal={deal}
        onClose={() => setWinLoseMode(null)}
        onSuccess={(updated) => {
          setWinLoseMode(null);
          handleSaved(updated);
        }}
      />
    </div>
  );
};

export default DealDetailsComponent;
