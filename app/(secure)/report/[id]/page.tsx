"use client";

import React, { use, useState, useEffect } from "react";
import Link from "next/link";
import { toast } from "sonner";
import { getReport, AppApiError, parseDefinition } from "@/lib/report/api";
import type { ReportDefinition, ReportOut, Visibility } from "@/lib/report/types";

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
 * Report builder / detail page shell.
 *
 * Owns all shared state that T9 (builder panel) and T10 (preview) will consume.
 * T11 replaces the placeholder <div> regions below with the real components and
 * adds the Save / Publish button.
 *
 * Sentinel route: /report/new → CREATE MODE (no fetch, empty definition).
 * All other IDs → EDIT MODE (fetches the saved report, hydrates state).
 *
 * ─── Prop contracts for T11 to wire ─────────────────────────────────────────
 *
 * ReportBuilderPanel props:
 *   { value: ReportDefinition; onChange: (d: ReportDefinition) => void;
 *     name: string; onNameChange: (n: string) => void;
 *     visibility: Visibility; onVisibilityChange: (v: Visibility) => void;
 *     canPublish: boolean; readOnly?: boolean }
 *
 * ReportPreview props:
 *   { reportId: string | null; definition: ReportDefinition }
 *   // reportId is null in create mode → Run / Export disabled until saved
 */
export default function ReportBuilderPage({ params }: ReportBuilderPageProps) {
  const { id } = use(params);

  const isCreate = id === "new";
  const mode: Mode = isCreate ? "create" : "edit";

  // ── Shared state — contract is fixed here; passed to T9/T10 by T11 ───────
  const [definition, setDefinition] = useState<ReportDefinition>(DEFAULT_DEFINITION);
  const [name, setName] = useState<string>("");
  const [visibility, setVisibility] = useState<Visibility>("private");
  const [report, setReport] = useState<ReportOut | null>(null);
  const [loading, setLoading] = useState<boolean>(!isCreate);
  const [notFound, setNotFound] = useState<boolean>(false);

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
          href="/analytics"
          className="flex items-center gap-2 px-6 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-all font-bold mt-4"
        >
          Back to Analytics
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
          {mode === "edit" ? (
            <h1 className="text-2xl font-bold tracking-tight text-foreground dark:text-white">
              {/* report.name is the persisted name; name state may have unsaved edits (T11) */}
              {name || report?.name || "Report"}
            </h1>
          ) : (
            <>
              <h1 className="text-2xl font-bold tracking-tight text-foreground dark:text-white mb-1">
                New Report
              </h1>
              {/* name / setName wired now so the state setter is exercised before T11 lands */}
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Report name…"
                className="text-sm border-b border-border bg-transparent text-foreground focus:outline-none focus:border-blue-500 w-72 py-0.5"
                aria-label="Report name"
              />
            </>
          )}
        </div>

        {/* visibility / setVisibility wired now; also surfaces definition.kind label */}
        <div className="flex items-center gap-2 shrink-0">
          <label
            htmlFor="report-visibility"
            className="text-xs text-muted-foreground"
          >
            Visibility:
          </label>
          <select
            id="report-visibility"
            value={visibility}
            onChange={(e) => setVisibility(e.target.value as Visibility)}
            className="text-xs border border-border rounded px-2 py-1 bg-transparent text-foreground focus:outline-none"
          >
            <option value="private">Private</option>
            <option value="workspace">Workspace</option>
          </select>
          {/* definition.kind surfaced here so the variable is read before T11 replaces the placeholder */}
          <span className="text-xs text-muted-foreground capitalize">
            {definition.kind}
          </span>
        </div>
      </div>

      {/* ── Two-region builder layout ── */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        {/*
         * LEFT: Builder panel placeholder
         * T11 replaces this <div> with:
         *   <ReportBuilderPanel
         *     value={definition}
         *     onChange={setDefinition}
         *     name={name}
         *     onNameChange={setName}
         *     visibility={visibility}
         *     onVisibilityChange={setVisibility}
         *     canPublish={mode === "edit" || name.trim().length > 0}
         *   />
         */}
        <div
          className="xl:col-span-1 border-2 border-dashed border-border rounded-xl p-6 flex items-center justify-center min-h-[400px] text-muted-foreground text-sm text-center"
          aria-label="Builder panel placeholder"
        >
          Report builder panel (T9 — wired in T11)
        </div>

        {/*
         * RIGHT: Preview placeholder
         * T11 replaces this <div> with:
         *   <ReportPreview
         *     reportId={mode === "edit" ? id : null}
         *     definition={definition}
         *   />
         */}
        <div
          className="xl:col-span-2 border-2 border-dashed border-border rounded-xl p-6 flex items-center justify-center min-h-[400px] text-muted-foreground text-sm text-center"
          aria-label="Preview placeholder"
        >
          Report preview (T10 — wired in T11)
        </div>
      </div>
    </div>
  );
}
