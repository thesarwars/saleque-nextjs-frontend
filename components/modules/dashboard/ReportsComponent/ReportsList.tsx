"use client";

import React, { useEffect, useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Can } from "@/components/shared/Can";

import { listReports, deleteReport, updateReport, AppApiError } from "@/lib/report/api";
import type { ReportOut } from "@/lib/report/types";
import type { ReportKind } from "@/lib/report/types";
import { getUserProfile } from "@/lib/auth/userProfile";

// ─── Helpers ─────────────────────────────────────────────────────────────────

function formatDate(iso: string): string {
  try {
    return new Intl.DateTimeFormat("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
    }).format(new Date(iso));
  } catch {
    return iso;
  }
}

function extractKind(definition: Record<string, unknown>): string {
  const k = definition.kind;
  if (typeof k === "string") return k;
  return "—";
}

const KIND_LABELS: Record<ReportKind, string> = {
  deal: "Deal",
  lead: "Lead",
  task: "Task",
  activity: "Activity",
};

function kindLabel(raw: string): string {
  return KIND_LABELS[raw as ReportKind] ?? raw;
}

function truncateId(id: string): string {
  // Show first 8 chars of UUID, e.g. "01958e3f"
  return id.slice(0, 8);
}

// ─── Row skeleton ─────────────────────────────────────────────────────────────

function RowSkeleton() {
  return (
    <tr className="border-b border-border/50">
      <td className="px-4 py-3"><Skeleton className="h-4 w-40" /></td>
      <td className="px-4 py-3"><Skeleton className="h-5 w-16 rounded-full" /></td>
      <td className="px-4 py-3"><Skeleton className="h-5 w-20 rounded-full" /></td>
      <td className="px-4 py-3"><Skeleton className="h-4 w-20" /></td>
      <td className="px-4 py-3"><Skeleton className="h-4 w-24" /></td>
      <td className="px-4 py-3"><Skeleton className="h-4 w-28" /></td>
    </tr>
  );
}

// ─── Inline Rename ────────────────────────────────────────────────────────────

interface InlineRenameProps {
  reportId: string;
  currentName: string;
  onDone: () => void;
}

function InlineRename({ reportId, currentName, onDone }: InlineRenameProps) {
  const [value, setValue] = useState(currentName);
  const [saving, setSaving] = useState(false);

  async function handleSave() {
    const trimmed = value.trim();
    if (!trimmed || trimmed === currentName) {
      onDone();
      return;
    }
    setSaving(true);
    try {
      await updateReport(reportId, { name: trimmed });
      toast.success("Report renamed");
      onDone();
    } catch (err: unknown) {
      if (err instanceof AppApiError) {
        toast.error(err.message);
      } else {
        toast.error("Failed to rename report");
      }
    } finally {
      setSaving(false);
    }
  }

  function handleKeyDown(e: React.KeyboardEvent<HTMLInputElement>) {
    if (e.key === "Enter") {
      void handleSave();
    } else if (e.key === "Escape") {
      onDone();
    }
  }

  return (
    <input
      className="border border-border rounded px-2 py-0.5 text-sm bg-background text-foreground w-48 focus:outline-none focus:ring-2 focus:ring-ring"
      value={value}
      onChange={(e) => setValue(e.target.value)}
      onBlur={() => void handleSave()}
      onKeyDown={handleKeyDown}
      disabled={saving}
      autoFocus
      aria-label="Rename report"
    />
  );
}

// ─── Report Row ───────────────────────────────────────────────────────────────

interface ReportRowProps {
  report: ReportOut;
  currentUserId: string | null;
  onDeleted: () => void;
  onRenamed: () => void;
}

function ReportRow({ report, currentUserId, onDeleted, onRenamed }: ReportRowProps) {
  const router = useRouter();
  const [renaming, setRenaming] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const kind = extractKind(report.definition);
  const isOwner = currentUserId !== null && report.owner_user_id === currentUserId;

  function handleRowClick(e: React.MouseEvent<HTMLTableRowElement>) {
    // Don't navigate if clicking an interactive element inside the row
    const target = e.target as HTMLElement;
    if (
      target.tagName === "BUTTON" ||
      target.tagName === "INPUT" ||
      target.closest("button") ||
      target.closest("input")
    ) {
      return;
    }
    router.push(`/report/${report.id}`);
  }

  async function handleDelete(e: React.MouseEvent) {
    e.stopPropagation();
    const confirmed = window.confirm(
      `Delete report "${report.name}"? This cannot be undone.`
    );
    if (!confirmed) return;
    setDeleting(true);
    try {
      await deleteReport(report.id);
      toast.success("Report deleted");
      onDeleted();
    } catch (err: unknown) {
      if (err instanceof AppApiError) {
        toast.error(err.message);
      } else {
        toast.error("Failed to delete report");
      }
    } finally {
      setDeleting(false);
    }
  }

  function handleRenameClick(e: React.MouseEvent) {
    e.stopPropagation();
    setRenaming(true);
  }

  function handleRenameDone() {
    setRenaming(false);
    onRenamed();
  }

  return (
    <tr
      className="border-b border-border/50 hover:bg-muted/30 cursor-pointer transition-colors"
      onClick={handleRowClick}
    >
      {/* Name */}
      <td className="px-4 py-3 text-sm font-medium text-foreground">
        {renaming ? (
          <InlineRename
            reportId={report.id}
            currentName={report.name}
            onDone={handleRenameDone}
          />
        ) : (
          <span className="truncate max-w-[200px] block">{report.name}</span>
        )}
      </td>

      {/* Kind badge */}
      <td className="px-4 py-3">
        <span className="inline-flex items-center rounded-full bg-muted/60 px-2.5 py-0.5 text-xs font-medium text-muted-foreground capitalize">
          {kindLabel(kind)}
        </span>
      </td>

      {/* Visibility badge */}
      <td className="px-4 py-3">
        {report.visibility === "workspace" ? (
          <span className="inline-flex items-center rounded-full bg-blue-100 dark:bg-blue-900/40 px-2.5 py-0.5 text-xs font-medium text-blue-700 dark:text-blue-300">
            Workspace
          </span>
        ) : (
          <span className="inline-flex items-center rounded-full bg-muted/60 px-2.5 py-0.5 text-xs font-medium text-muted-foreground">
            Private
          </span>
        )}
      </td>

      {/* Owner */}
      <td className="px-4 py-3 text-sm text-muted-foreground">
        {isOwner ? (
          <span className="text-foreground font-medium">You</span>
        ) : (
          <span className="font-mono text-xs">{truncateId(report.owner_user_id)}</span>
        )}
      </td>

      {/* Updated */}
      <td className="px-4 py-3 text-sm text-muted-foreground">
        {formatDate(report.updated_at)}
      </td>

      {/* Actions — gated */}
      <td className="px-4 py-3">
        <Can perm="manage:report:workspace">
          <div className="flex items-center gap-2">
            <Button
              variant="ghost"
              size="sm"
              className="h-7 px-2 text-xs"
              onClick={handleRenameClick}
              disabled={renaming || deleting}
            >
              Rename
            </Button>
            <Button
              variant="ghost"
              size="sm"
              className="h-7 px-2 text-xs text-rose-600 hover:text-rose-700 hover:bg-rose-50 dark:hover:bg-rose-950/30"
              onClick={(e) => void handleDelete(e)}
              disabled={deleting}
            >
              {deleting ? "Deleting…" : "Delete"}
            </Button>
          </div>
        </Can>
      </td>
    </tr>
  );
}

// ─── Empty state ──────────────────────────────────────────────────────────────

function EmptyState() {
  return (
    <div className="flex flex-col items-center justify-center py-16 gap-3 text-center">
      <div className="p-3 bg-muted/40 rounded-full">
        <svg
          className="w-8 h-8 text-muted-foreground"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
          aria-hidden="true"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={1.5}
            d="M9 17v-2m3 2v-4m3 4v-6m2 10H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
          />
        </svg>
      </div>
      <div>
        <p className="text-sm font-medium text-foreground">No saved reports yet</p>
        <p className="text-xs text-muted-foreground mt-1">
          Create a report to analyse your CRM data.
        </p>
      </div>
      <Can perm="create:report:own">
        <Button asChild size="sm" className="mt-2">
          <Link href="/report/new">New report</Link>
        </Button>
      </Can>
    </div>
  );
}

// ─── Main ReportsList component ───────────────────────────────────────────────

export function ReportsList() {
  const [loading, setLoading] = useState(true);
  const [reports, setReports] = useState<ReportOut[]>([]);
  // Resolve current user ID eagerly from local profile store (avoids setState in effect)
  const [currentUserId] = useState<string | null>(() => {
    if (typeof window === "undefined") return null;
    const profile = getUserProfile();
    return profile?.id ?? null;
  });

  const fetchReports = useCallback(async () => {
    setLoading(true);
    try {
      const data = await listReports();
      setReports(data.items);
    } catch (err: unknown) {
      if (err instanceof AppApiError) {
        toast.error(err.message);
      } else {
        toast.error("Failed to load reports. Please try again.");
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void fetchReports();
  }, [fetchReports]);

  return (
    <div className="space-y-6 p-6 bg-[#fefeff] dark:bg-transparent">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="p-2.5 bg-card dark:bg-[#1c1c1b] rounded-lg border border-border/50">
            <svg
              className="w-6 h-6 text-foreground"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
              aria-hidden="true"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={1.5}
                d="M9 17v-2m3 2v-4m3 4v-6m2 10H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
              />
            </svg>
          </div>
          <h1 className="text-3xl font-bold tracking-tight text-foreground dark:text-white">
            Reports
          </h1>
        </div>

        <div className="flex items-center gap-3">
          {/* Refresh */}
          <Button
            variant="outline"
            size="icon"
            className="w-10 h-10 rounded-lg dark:bg-[#10100f] dark:border-border/50"
            onClick={() => void fetchReports()}
            disabled={loading}
            aria-label="Refresh reports"
          >
            <svg
              className={`w-5 h-5 text-muted-foreground ${loading ? "animate-spin" : ""}`}
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
              aria-hidden="true"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"
              />
            </svg>
          </Button>

          {/* New report — gated */}
          <Can perm="create:report:own">
            <Button
              asChild
              className="h-10 px-4 rounded-lg font-medium bg-foreground text-background dark:bg-white dark:text-black hover:opacity-90"
            >
              <Link href="/report/new">New report</Link>
            </Button>
          </Can>
        </div>
      </div>

      {/* Table */}
      <div className="rounded-xl border border-border/50 bg-[#f9fafb] dark:bg-[#1c1c1b] overflow-hidden">
        <table className="w-full text-left">
          <thead>
            <tr className="border-b border-border/50 bg-muted/30">
              <th className="px-4 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                Name
              </th>
              <th className="px-4 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                Kind
              </th>
              <th className="px-4 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                Visibility
              </th>
              <th className="px-4 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                Owner
              </th>
              <th className="px-4 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                Updated
              </th>
              <th className="px-4 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                Actions
              </th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <>
                <RowSkeleton />
                <RowSkeleton />
                <RowSkeleton />
              </>
            ) : reports.length === 0 ? (
              <tr>
                <td colSpan={6}>
                  <EmptyState />
                </td>
              </tr>
            ) : (
              reports.map((report) => (
                <ReportRow
                  key={report.id}
                  report={report}
                  currentUserId={currentUserId}
                  onDeleted={() => void fetchReports()}
                  onRenamed={() => void fetchReports()}
                />
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
