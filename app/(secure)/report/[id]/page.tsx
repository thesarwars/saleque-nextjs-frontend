"use client";

import React, { use, useState, useEffect, useMemo } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import {
  getReport,
  createReport,
  updateReport,
  AppApiError,
  parseDefinition,
} from "@/lib/report/api";
import type {
  ReportCreate,
  ReportUpdate,
  ReportDefinition,
  ReportOut,
  Visibility,
} from "@/lib/report/types";
import { buildReportName } from "@/lib/report/reportName";
import { usePermission } from "@/lib/permissions/usePermission";
import { getUserProfile, getActiveWorkspaceId } from "@/lib/auth/userProfile";
import { listOrganizations } from "@/lib/workspace/api";
import { ReportBuilderPanel } from "@/components/modules/dashboard/ReportsComponent/ReportBuilderPanel";
import { ReportPreview } from "@/components/modules/dashboard/ReportsComponent/ReportPreview";
import { Button } from "@/components/ui/button";

// ─── Route prop type (params is a Promise in the app router) ─────────────────

interface ReportBuilderPageProps {
  params: Promise<{ id: string }>;
}

// ─── Mode discriminant ────────────────────────────────────────────────────────

type Mode = "create" | "edit";

// ─── Sentinel default for create mode ────────────────────────────────────────

const DEFAULT_DEFINITION: ReportDefinition = {
  kind: "deal",
  dimensions: [],
  measures: [],
  filters: [],
};

// ─── Page component ───────────────────────────────────────────────────────────

/**
 * Report builder / detail page.
 *
 * Owns all shared state consumed by ReportBuilderPanel (T9) and ReportPreview (T10).
 * T11 (this commit) wires the Save / Publish button and full RBAC gating.
 *
 * Sentinel route: /report/new → CREATE MODE (no fetch, empty definition).
 * All other IDs → EDIT MODE (fetches the saved report, hydrates state).
 *
 * RBAC:
 *   canCreate  = usePermission('create:report:own')
 *   canManage  = usePermission('manage:report:workspace')
 *   canPublish = canManage === true  (workspace visibility requires manage perm)
 *   isOwner    = report?.owner_user_id === currentUserId
 *   isReadOnly = mode === 'edit' && !isOwner && canManage !== true
 */
export default function ReportBuilderPage({ params }: ReportBuilderPageProps) {
  const { id } = use(params);
  const router = useRouter();

  const isCreate = id === "new";
  const mode: Mode = isCreate ? "create" : "edit";

  // ── Current user ID — resolved once from the local profile store ──────────
  // Mirrors ReportsList.tsx: useState initialiser so the value is stable across
  // renders without triggering a re-render on mount.
  const [currentUserId] = useState<string | null>(() => {
    if (typeof window === "undefined") return null;
    const profile = getUserProfile();
    return profile?.id ?? null;
  });

  // ── Current user's display name — appended to private auto-names ──────────
  // Resolved AFTER mount (not a render-time read): reading getUserProfile()
  // during render returns "" on the server but a value on the client, which
  // mismatches the auto-name preview and triggers a hydration error. Deferring
  // to an effect makes SSR and the client's first render agree (both ""), then
  // fills in on the client — same deferred pattern as workspaceName below.
  const [userName, setUserName] = useState<string>("");
  useEffect(() => {
    // Deliberate post-mount client-only read to avoid the SSR hydration mismatch
    // on the private-report name suffix; the extra render is the intended effect.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setUserName(getUserProfile()?.full_name ?? "");
  }, []);

  // ── Active workspace name — resolved once for the auto-name preview ───────
  // Mirrors SidebarPresenter: match the active workspace id against the org list.
  const [workspaceName, setWorkspaceName] = useState<string>("");
  useEffect(() => {
    let cancelled = false;
    const activeId = getActiveWorkspaceId();
    listOrganizations()
      .then((orgs) => {
        if (cancelled) return;
        const all = orgs.flatMap((o) => o.workspaces);
        const ws =
          (activeId ? all.find((w) => w.id === activeId) : null) ?? all[0];
        if (ws) setWorkspaceName(ws.name);
      })
      .catch(() => {
        // Preview falls back to "Workspace"; the backend is authoritative on save.
      });
    return () => {
      cancelled = true;
    };
  }, []);

  // ── Shared state — threaded into the panel / preview ─────────────────────
  const [definition, setDefinition] = useState<ReportDefinition>(DEFAULT_DEFINITION);
  const [name, setName] = useState<string>("");
  // Whether the user has manually edited the Name field. Until they do (create
  // mode), the field is pre-filled with the live auto-generated name; clearing
  // it reverts to auto.
  const [nameTouched, setNameTouched] = useState<boolean>(false);
  const [visibility, setVisibility] = useState<Visibility>("private");
  const [report, setReport] = useState<ReportOut | null>(null);
  const [loading, setLoading] = useState<boolean>(!isCreate);
  const [notFound, setNotFound] = useState<boolean>(false);

  // ── Save state ────────────────────────────────────────────────────────────
  const [saving, setSaving] = useState(false);
  /** Non-null when the backend returned a 422; shown inline near the Save button. */
  const [saveError, setSaveError] = useState<string | null>(null);

  // ── RBAC ─────────────────────────────────────────────────────────────────
  const canCreate = usePermission("create:report:own");
  const canManage = usePermission("manage:report:workspace");

  /**
   * Publishing (visibility = 'workspace') requires manage:report:workspace.
   * Enforced client-side here; backend gap is a noted follow-up.
   */
  const canPublish = canManage === true;

  /** True only when both userId and report are resolved and they match. */
  const isOwner =
    currentUserId !== null &&
    report !== null &&
    report.owner_user_id === currentUserId;

  /**
   * isReadOnly: the user can RUN / EXPORT via the preview panel but cannot
   * mutate the builder definition or save changes.
   * Stays false in create mode (everyone allowed to build before save-gate fires).
   * During permissions loading (canManage === null), non-owners see read-only
   * temporarily — acceptable per spec.
   */
  const isReadOnly = mode === "edit" && !isOwner && canManage !== true;

  // ── Live auto-name preview — mirrors the backend generator exactly ─────────
  // Recomputes as kind / date range / visibility change so the field shows the
  // real-time name that will be saved when Name is left blank.
  const autoName = useMemo(
    () =>
      buildReportName({
        workspaceName,
        kind: definition.kind,
        dateFrom: definition.date_from,
        dateTo: definition.date_to,
        visibility,
        userName,
      }),
    [
      workspaceName,
      definition.kind,
      definition.date_from,
      definition.date_to,
      visibility,
      userName,
    ]
  );

  // The name shown in the field: the live auto-name in create mode until the
  // user types (then their value); the loaded/edited value in edit mode.
  const effectiveName = isCreate && !nameTouched ? autoName : name;

  // Editing the field marks it touched; clearing it reverts to the auto-name.
  function handleNameChange(value: string) {
    if (value.trim() === "") {
      setNameTouched(false);
      setName("");
    } else {
      setNameTouched(true);
      setName(value);
    }
  }

  // ── EDIT MODE: fetch the saved report ────────────────────────────────────
  useEffect(() => {
    if (isCreate) return;

    let cancelled = false;
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setLoading(true);
    setNotFound(false);

    getReport(id)
      .then((fetched) => {
        if (cancelled) return;
        setReport(fetched);
        setName(fetched.name);
        setVisibility(fetched.visibility);
        try {
          setDefinition(parseDefinition(fetched.definition));
        } catch (err) {
          // definition is malformed in DB — show toast but stay on page
          toast.error(
            err instanceof Error ? err.message : "Invalid report definition"
          );
        }
      })
      .catch((err: unknown) => {
        if (cancelled) return;
        if (err instanceof AppApiError && err.status === 404) {
          setNotFound(true);
        } else {
          toast.error(
            err instanceof Error ? err.message : "Failed to load report"
          );
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [id, isCreate]);

  // ── SAVE handler ──────────────────────────────────────────────────────────
  async function handleSave() {
    setSaveError(null);

    // Defensive publish guard: if the toggle is somehow 'workspace' but the user
    // lacks the permission (e.g. perm just expired), force back to 'private'.
    const safeVisibility: Visibility =
      visibility === "workspace" && !canPublish ? "private" : visibility;

    setSaving(true);
    try {
      if (mode === "create") {
        // Untouched name → omit so the backend auto-generates authoritatively
        // (the field already shows the same value the backend will produce). A
        // name the user actually typed is sent verbatim.
        const customName = nameTouched ? name.trim() : "";
        const body: ReportCreate = {
          definition,
          visibility: safeVisibility,
          ...(customName ? { name: customName } : {}),
        };
        const created = await createReport(body);
        toast.success("Report created");
        // Navigate to the new report's edit page (replaces /report/new in history).
        router.replace(`/report/${created.id}`);
      } else {
        if (!report) return;
        // Blank name on an existing report → leave the stored name unchanged.
        const trimmedName = name.trim();
        const body: ReportUpdate = {
          definition,
          visibility: safeVisibility,
          ...(trimmedName ? { name: trimmedName } : {}),
        };
        const updated = await updateReport(report.id, body);
        // Hydrate local state from the persisted response so the page reflects
        // any server-side normalisation (e.g. trimmed name).
        setReport(updated);
        setName(updated.name);
        setVisibility(updated.visibility);
        try {
          setDefinition(parseDefinition(updated.definition));
        } catch {
          // Keep current definition state if the round-trip parse fails.
        }
        toast.success("Report saved");
      }
    } catch (err: unknown) {
      if (err instanceof AppApiError) {
        if (err.status === 422) {
          // Validation error (e.g. invalid dimension/measure combo, missing
          // period_bucket) — surface inline near the button AND as a toast.
          setSaveError(err.message);
          toast.error(err.message);
        } else {
          toast.error(err.message);
        }
      } else {
        toast.error("Failed to save report");
      }
    } finally {
      setSaving(false);
    }
  }

  // ── Save button visibility ────────────────────────────────────────────────
  // In edit mode when the user is read-only: hide Save entirely (they can still run/export).
  const showSaveButton = mode === "create" || !isReadOnly;

  // Disable when: currently submitting, the effective name is empty (never in
  // create mode — the auto-name always fills it), or in create mode where
  // canCreate is explicitly false (null = optimistic / still loading → allow).
  const saveDisabled =
    saving ||
    effectiveName.trim().length === 0 ||
    (mode === "create" && canCreate === false);

  // ── Loading state (mirrors deal/[id] UX) ─────────────────────────────────
  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen text-muted-foreground text-sm">
        Loading report…
      </div>
    );
  }

  // ── Not-found state (mirrors deal/[id] UX) ────────────────────────────────
  if (notFound) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] gap-4 p-8 bg-white dark:bg-[#000000] text-foreground dark:text-white">
        <h2 className="text-2xl font-bold">Report not found</h2>
        <p className="text-muted-foreground italic">
          The report with ID &quot;{id}&quot; does not exist or you do not have
          access.
        </p>
        <Link
          href="/reports"
          className="flex items-center gap-2 px-6 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-all font-bold mt-4"
        >
          Back to Reports
        </Link>
      </div>
    );
  }

  // ── Builder shell ─────────────────────────────────────────────────────────
  return (
    <div className="space-y-6 p-6 bg-[#fefeff] dark:bg-transparent">
      {/* ── Header ── */}
      <div className="flex flex-col md:flex-row md:items-center gap-4">
        <div className="flex-1">
          <h1 className="text-2xl font-bold tracking-tight text-foreground dark:text-white">
            {mode === "create"
              ? "New Report"
              : name || report?.name || "Report"}
          </h1>
          {isReadOnly && (
            <p className="text-xs text-muted-foreground mt-0.5">
              View only — you are not the owner of this report.
            </p>
          )}
        </div>

        {/* Save button + inline 422 validation error */}
        {showSaveButton && (
          <div className="flex flex-col items-end gap-1 shrink-0">
            <Button
              size="sm"
              onClick={() => void handleSave()}
              disabled={saveDisabled}
              className="h-9 px-5 font-medium"
            >
              {saving ? "Saving…" : "Save"}
            </Button>
            {saveError !== null && (
              <p
                role="alert"
                className="text-xs text-rose-500 max-w-[280px] text-right leading-tight"
              >
                {saveError}
              </p>
            )}
          </div>
        )}
      </div>

      {/* ── Two-region builder layout ── */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        {/* LEFT: Builder panel */}
        <div className="xl:col-span-1">
          <ReportBuilderPanel
            value={definition}
            onChange={setDefinition}
            name={effectiveName}
            onNameChange={handleNameChange}
            nameIsAuto={isCreate && !nameTouched}
            visibility={visibility}
            onVisibilityChange={setVisibility}
            canPublish={canPublish}
            readOnly={isReadOnly}
          />
        </div>

        {/* RIGHT: Preview — reportId null in create mode disables Run / Export */}
        <div className="xl:col-span-2">
          <ReportPreview
            reportId={mode === "create" ? null : report?.id ?? null}
            definition={definition}
          />
        </div>
      </div>
    </div>
  );
}
