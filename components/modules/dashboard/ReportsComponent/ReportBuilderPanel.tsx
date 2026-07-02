"use client";

import React from "react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

import type {
  ReportDefinition,
  ReportFilter,
  ReportKind,
  Visibility,
  Dimension,
  Measure,
  FilterOp,
  PeriodBucket,
} from "@/lib/report/types";
import {
  dimensionsFor,
  measuresFor,
  filterFieldsFor,
  requiresPeriodBucket,
  PERIOD_BUCKET_OPTIONS,
  FILTER_OPS,
} from "@/lib/report/allowlist";

// ─── Prop contract (fixed by T8 page — do not change) ─────────────────────────

interface ReportBuilderPanelProps {
  value: ReportDefinition;
  onChange: (next: ReportDefinition) => void;
  name: string;
  onNameChange: (n: string) => void;
  /**
   * Live auto-generated name shown when the Name field is left blank.
   * Rendered as the input placeholder + a preview line; updates in real time
   * as kind / date range / visibility change. Optional — omit to keep the
   * plain "Untitled report…" placeholder.
   */
  namePreview?: string;
  visibility: Visibility;
  onVisibilityChange: (v: Visibility) => void;
  /** false => disable the workspace-visibility toggle (RBAC: manage:report:workspace) */
  canPublish: boolean;
  /** true => render all controls disabled (edit mode without manage perm) */
  readOnly?: boolean;
}

// ─── Static display maps ──────────────────────────────────────────────────────

const KIND_OPTIONS: { value: ReportKind; label: string }[] = [
  { value: "deal", label: "Deal" },
  { value: "lead", label: "Lead" },
  { value: "task", label: "Task" },
  { value: "activity", label: "Activity" },
];

const DIMENSION_LABELS: Record<Dimension, string> = {
  owner: "Owner",
  stage: "Stage",
  status: "Status",
  source: "Source",
  date_period: "Date Period",
  priority: "Priority",
  kind: "Kind",
};

const MEASURE_LABELS: Record<Measure, string> = {
  count: "Count",
  sum_amount: "Sum Amount",
  avg_amount: "Avg Amount",
  avg_cycle_time: "Avg Cycle Time",
};

const PERIOD_BUCKET_LABELS: Record<PeriodBucket, string> = {
  day: "Day",
  week: "Week",
  month: "Month",
};

const FILTER_OP_LABELS: Record<FilterOp, string> = {
  eq: "Equals",
  neq: "Not Equals",
  in: "In (comma-sep)",
  not_in: "Not In (comma-sep)",
};

// ─── Filter value encoding helpers ────────────────────────────────────────────

/**
 * Converts a stored filter value to a display string for a text input.
 * For 'in'/'not_in' ops, the value is an array — join with ", ".
 * For 'eq'/'neq', the value is a raw string.
 */
function filterValueToString(op: FilterOp, value: unknown): string {
  if (op === "in" || op === "not_in") {
    if (Array.isArray(value)) return (value as string[]).join(", ");
    return "";
  }
  return typeof value === "string" ? value : "";
}

/**
 * Parses a user's text input into the correct stored value type.
 * For 'in'/'not_in': split on comma, trim, drop empty strings → string[].
 * For 'eq'/'neq': raw string.
 */
function stringToFilterValue(op: FilterOp, text: string): unknown {
  if (op === "in" || op === "not_in") {
    return text
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);
  }
  return text;
}

// ─── Section wrapper ──────────────────────────────────────────────────────────

function Section({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <div className="space-y-2">
      <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
        {title}
      </p>
      {children}
    </div>
  );
}

// ─── ReportBuilderPanel ────────────────────────────────────────────────────────

export function ReportBuilderPanel({
  value,
  onChange,
  name,
  onNameChange,
  namePreview,
  visibility,
  onVisibilityChange,
  canPublish,
  readOnly = false,
}: ReportBuilderPanelProps) {
  // Show the live auto-name preview only while the user hasn't typed a name.
  const showNamePreview = name.trim().length === 0 && !!namePreview?.trim();
  // ── Derived data ─────────────────────────────────────────────────────────
  const availableDims = dimensionsFor(value.kind);
  const availableMeasures = measuresFor(value.kind);
  const filterFields = filterFieldsFor(value.kind);
  const showPeriodBucket = requiresPeriodBucket(value.dimensions);

  // ── 2. KIND change — resets now-invalid fields ────────────────────────────
  function handleKindChange(newKind: ReportKind) {
    const allowedDims = dimensionsFor(newKind);
    const allowedMeasures = measuresFor(newKind);
    const allowedFilterFields = filterFieldsFor(newKind);

    const nextDims = value.dimensions.filter((d) =>
      allowedDims.includes(d)
    ) as Dimension[];
    const nextMeasures = value.measures.filter((m) =>
      allowedMeasures.includes(m)
    ) as Measure[];
    const nextFilters = value.filters.filter((f) =>
      allowedFilterFields.includes(f.field)
    );
    const needsBucket = requiresPeriodBucket(nextDims);

    onChange({
      kind: newKind,
      dimensions: nextDims,
      measures: nextMeasures,
      filters: nextFilters,
      date_from: value.date_from,
      date_to: value.date_to,
      period_bucket: needsBucket ? (value.period_bucket ?? "month") : undefined,
    });
  }

  // ── 3. DIMENSIONS toggle ─────────────────────────────────────────────────
  function handleDimensionToggle(dim: Dimension, checked: boolean) {
    const nextDims: Dimension[] = checked
      ? [...value.dimensions, dim]
      : value.dimensions.filter((d) => d !== dim);
    const needsBucket = requiresPeriodBucket(nextDims);
    onChange({
      ...value,
      dimensions: nextDims,
      // auto-default to 'month' when date_period is first selected
      period_bucket: needsBucket
        ? (value.period_bucket ?? "month")
        : undefined,
    });
  }

  // ── 4. MEASURES toggle ───────────────────────────────────────────────────
  function handleMeasureToggle(measure: Measure, checked: boolean) {
    const nextMeasures: Measure[] = checked
      ? [...value.measures, measure]
      : value.measures.filter((m) => m !== measure);
    onChange({ ...value, measures: nextMeasures });
  }

  // ── 5. FILTERS ───────────────────────────────────────────────────────────
  function handleAddFilter() {
    const defaultField = filterFields[0] ?? "";
    const newFilter: ReportFilter = {
      field: defaultField,
      op: "eq",
      value: "",
    };
    onChange({ ...value, filters: [...value.filters, newFilter] });
  }

  function handleRemoveFilter(idx: number) {
    onChange({
      ...value,
      filters: value.filters.filter((_, i) => i !== idx),
    });
  }

  function handleFilterField(idx: number, field: string) {
    onChange({
      ...value,
      filters: value.filters.map((f, i) =>
        i === idx ? { ...f, field, value: "" } : f
      ),
    });
  }

  function handleFilterOp(idx: number, op: FilterOp) {
    // Reset value on op change to avoid type mismatch (string vs array)
    onChange({
      ...value,
      filters: value.filters.map((f, i) =>
        i === idx ? { ...f, op, value: "" } : f
      ),
    });
  }

  function handleFilterValue(idx: number, text: string) {
    const filter = value.filters[idx];
    if (!filter) return;
    onChange({
      ...value,
      filters: value.filters.map((f, i) =>
        i === idx ? { ...f, value: stringToFilterValue(filter.op, text) } : f
      ),
    });
  }

  // ── 6. DATE RANGE ────────────────────────────────────────────────────────
  function handleDateFrom(date: string) {
    onChange({ ...value, date_from: date || undefined });
  }

  function handleDateTo(date: string) {
    onChange({ ...value, date_to: date || undefined });
  }

  // ── 7. PERIOD BUCKET ─────────────────────────────────────────────────────
  function handlePeriodBucket(bucket: string) {
    onChange({ ...value, period_bucket: bucket as PeriodBucket });
  }

  // ─────────────────────────────────────────────────────────────────────────
  return (
    <Card className="bg-[#f9fafb] dark:bg-[#1c1c1b] border border-border/50 dark:border-none h-full">
      <CardHeader className="border-b border-border/50 pb-4">
        <CardTitle className="text-sm font-semibold text-foreground">
          Report Definition
        </CardTitle>
      </CardHeader>

      <CardContent className="space-y-6 pt-4">
        {/* ── 1. Report Name ── */}
        <Section title="Report Name">
          <div className="space-y-1.5">
            <Label
              htmlFor="rbp-name"
              className="text-sm text-foreground"
            >
              Name
            </Label>
            <Input
              id="rbp-name"
              value={name}
              onChange={(e) => onNameChange(e.target.value)}
              placeholder={
                showNamePreview ? namePreview : "Untitled report…"
              }
              disabled={readOnly}
              aria-label="Report name"
            />
            {showNamePreview && (
              <p
                className="text-xs text-muted-foreground"
                aria-live="polite"
              >
                Auto-named:{" "}
                <span className="font-medium text-foreground/80">
                  {namePreview}
                </span>
                . Type to override.
              </p>
            )}
          </div>
        </Section>

        {/* ── 2. Entity Kind ── */}
        <Section title="Entity Kind">
          <Select
            value={value.kind}
            onValueChange={(v) => handleKindChange(v as ReportKind)}
            disabled={readOnly}
          >
            <SelectTrigger className="w-full" aria-label="Report kind">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {KIND_OPTIONS.map((opt) => (
                <SelectItem key={opt.value} value={opt.value}>
                  {opt.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </Section>

        {/* ── 3. Dimensions ── */}
        <Section title="Dimensions">
          <div className="grid grid-cols-2 gap-2">
            {availableDims.map((dim) => {
              const checked = value.dimensions.includes(dim);
              return (
                <label
                  key={dim}
                  htmlFor={`rbp-dim-${dim}`}
                  className="flex items-center gap-2 cursor-pointer"
                >
                  <Checkbox
                    id={`rbp-dim-${dim}`}
                    checked={checked}
                    onCheckedChange={(state) =>
                      handleDimensionToggle(dim, state === true)
                    }
                    disabled={readOnly}
                    aria-label={DIMENSION_LABELS[dim]}
                  />
                  <span className="text-sm text-foreground select-none">
                    {DIMENSION_LABELS[dim]}
                  </span>
                </label>
              );
            })}
          </div>
        </Section>

        {/* ── 4. Measures ── */}
        <Section title="Measures">
          <div className="grid grid-cols-2 gap-2">
            {availableMeasures.map((measure) => {
              const checked = value.measures.includes(measure);
              return (
                <label
                  key={measure}
                  htmlFor={`rbp-measure-${measure}`}
                  className="flex items-center gap-2 cursor-pointer"
                >
                  <Checkbox
                    id={`rbp-measure-${measure}`}
                    checked={checked}
                    onCheckedChange={(state) =>
                      handleMeasureToggle(measure, state === true)
                    }
                    disabled={readOnly}
                    aria-label={MEASURE_LABELS[measure]}
                  />
                  <span className="text-sm text-foreground select-none">
                    {MEASURE_LABELS[measure]}
                  </span>
                </label>
              );
            })}
          </div>
        </Section>

        {/* ── 5. Filters ── */}
        <Section title="Filters">
          <div className="space-y-2">
            {value.filters.length === 0 && (
              <p className="text-xs text-muted-foreground italic">
                No filters applied.
              </p>
            )}

            {value.filters.map((filter, idx) => (
              <div
                key={idx}
                className="flex flex-wrap items-center gap-2 rounded-lg border border-border/50 bg-muted/30 p-2"
              >
                {/* Field select */}
                <select
                  value={filter.field}
                  onChange={(e) => handleFilterField(idx, e.target.value)}
                  disabled={readOnly}
                  aria-label="Filter field"
                  className="rounded-md border border-input bg-transparent px-2 py-1.5 text-xs text-foreground focus:outline-none focus:ring-2 focus:ring-ring/50 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {filterFields.map((f) => (
                    <option key={f} value={f}>
                      {f}
                    </option>
                  ))}
                </select>

                {/* Op select */}
                <select
                  value={filter.op}
                  onChange={(e) =>
                    handleFilterOp(idx, e.target.value as FilterOp)
                  }
                  disabled={readOnly}
                  aria-label="Filter operator"
                  className="rounded-md border border-input bg-transparent px-2 py-1.5 text-xs text-foreground focus:outline-none focus:ring-2 focus:ring-ring/50 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {FILTER_OPS.map((op) => (
                    <option key={op} value={op}>
                      {FILTER_OP_LABELS[op]}
                    </option>
                  ))}
                </select>

                {/* Value input */}
                <input
                  type="text"
                  value={filterValueToString(filter.op, filter.value)}
                  onChange={(e) => handleFilterValue(idx, e.target.value)}
                  placeholder={
                    filter.op === "in" || filter.op === "not_in"
                      ? "val1, val2, …"
                      : "value"
                  }
                  disabled={readOnly}
                  aria-label="Filter value"
                  className="min-w-[80px] flex-1 rounded-md border border-input bg-transparent px-2 py-1.5 text-xs text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring/50 disabled:cursor-not-allowed disabled:opacity-50"
                />

                {/* Remove button */}
                {!readOnly && (
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    className="h-7 w-7 p-0 text-muted-foreground hover:bg-rose-50 hover:text-rose-500 dark:hover:bg-rose-950/30"
                    onClick={() => handleRemoveFilter(idx)}
                    aria-label="Remove filter"
                  >
                    &times;
                  </Button>
                )}
              </div>
            ))}

            {!readOnly && (
              <Button
                type="button"
                variant="outline"
                size="sm"
                className="h-8 w-full border-dashed text-xs"
                onClick={handleAddFilter}
                disabled={filterFields.length === 0}
              >
                + Add filter
              </Button>
            )}
          </div>
        </Section>

        {/* ── 6. Date Range ── */}
        <Section title="Date Range">
          <div className="grid grid-cols-2 gap-2">
            <div className="space-y-1">
              <Label
                htmlFor="rbp-date-from"
                className="text-xs text-muted-foreground"
              >
                From
              </Label>
              <Input
                id="rbp-date-from"
                type="date"
                value={value.date_from ?? ""}
                onChange={(e) => handleDateFrom(e.target.value)}
                disabled={readOnly}
                aria-label="Date from"
              />
            </div>
            <div className="space-y-1">
              <Label
                htmlFor="rbp-date-to"
                className="text-xs text-muted-foreground"
              >
                To
              </Label>
              <Input
                id="rbp-date-to"
                type="date"
                value={value.date_to ?? ""}
                onChange={(e) => handleDateTo(e.target.value)}
                disabled={readOnly}
                aria-label="Date to"
              />
            </div>
          </div>
        </Section>

        {/* ── 7. Period Bucket — shown only when date_period is a selected dimension ── */}
        {showPeriodBucket && (
          <Section title="Period Bucket">
            <Select
              value={value.period_bucket ?? "month"}
              onValueChange={handlePeriodBucket}
              disabled={readOnly}
            >
              <SelectTrigger className="w-full" aria-label="Period bucket">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {PERIOD_BUCKET_OPTIONS.map((bucket) => (
                  <SelectItem key={bucket} value={bucket}>
                    {PERIOD_BUCKET_LABELS[bucket]}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </Section>
        )}

        {/* ── 8. Visibility ── */}
        <Section title="Visibility">
          <div className="flex gap-2">
            <Button
              type="button"
              variant={visibility === "private" ? "default" : "outline"}
              size="sm"
              className="h-8 flex-1 text-xs"
              onClick={() => onVisibilityChange("private")}
              disabled={readOnly}
              aria-pressed={visibility === "private"}
            >
              Private
            </Button>
            <Button
              type="button"
              variant={visibility === "workspace" ? "default" : "outline"}
              size="sm"
              className="h-8 flex-1 text-xs"
              onClick={() => onVisibilityChange("workspace")}
              disabled={readOnly || !canPublish}
              aria-pressed={visibility === "workspace"}
            >
              Workspace
            </Button>
          </div>
          {!canPublish && (
            <p className="mt-1 text-xs text-muted-foreground">
              Requires manage permission to publish workspace-wide.
            </p>
          )}
        </Section>
      </CardContent>
    </Card>
  );
}
