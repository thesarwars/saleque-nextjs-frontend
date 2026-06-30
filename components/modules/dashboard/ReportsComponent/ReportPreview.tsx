"use client";

import React, { useState, useMemo } from "react";
import {
  LineChart,
  Line,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
} from "recharts";
import { toast } from "sonner";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  type ChartConfig,
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
} from "@/components/ui/chart";
import { runReport, exportReportCsv, AppApiError } from "@/lib/report/api";
import {
  chartFromRun,
  formatMeasureValue,
  measureLabel,
  PIE_COLORS,
} from "@/lib/report/chart";
import type { ReportDefinition, ReportRunOut, Measure } from "@/lib/report/types";

// ─── Prop contract (fixed by page T8) ────────────────────────────────────────

interface ReportPreviewProps {
  /** null → CREATE MODE (report not yet saved) — Run / Export buttons are disabled. */
  reportId: string | null;
  /** Used to derive the chart shape from the run rows via chartFromRun. */
  definition: ReportDefinition;
}

// ─── Loading placeholder ──────────────────────────────────────────────────────

function RunningPlaceholder() {
  return (
    <div className="flex items-center justify-center h-[220px]">
      <p className="text-sm text-muted-foreground animate-pulse">
        Running report…
      </p>
    </div>
  );
}

// ─── Idle placeholder (run not yet triggered) ─────────────────────────────────

function IdlePlaceholder({ createMode }: { createMode: boolean }) {
  return (
    <div className="flex items-center justify-center h-[220px]">
      <p className="text-sm text-muted-foreground text-center">
        {createMode
          ? "Save the report to preview / export."
          : 'Click "Run" to execute the report and see results.'}
      </p>
    </div>
  );
}

// ─── Chart section ────────────────────────────────────────────────────────────

interface ChartSectionProps {
  definition: ReportDefinition;
  run: ReportRunOut;
}

function ChartSection({ definition, run }: ChartSectionProps) {
  const chart = useMemo(
    () => chartFromRun(definition, run.rows),
    [definition, run],
  );

  // ChartConfig for line / bar series: each Measure key → colour from PIE_COLORS.
  const seriesConfig = useMemo<ChartConfig>(() => {
    const config: ChartConfig = {};
    definition.measures.forEach((m: Measure, i: number) => {
      config[m] = {
        label: measureLabel(m),
        color: PIE_COLORS[i % PIE_COLORS.length],
      };
    });
    return config;
  }, [definition]);

  // ChartConfig for pie slices: each slice name → colour stored on the slice itself.
  const pieConfig = useMemo<ChartConfig>(() => {
    if (chart.type !== "pie") return {};
    const config: ChartConfig = {};
    chart.data.forEach((item) => {
      config[item.name] = { label: item.name, color: item.color };
    });
    return config;
  }, [chart]);

  if (chart.type === "empty") {
    return (
      <div className="flex items-center justify-center h-[260px]">
        <p className="text-sm text-muted-foreground">
          No data for this report
        </p>
      </div>
    );
  }

  if (chart.type === "line") {
    return (
      <ChartContainer config={seriesConfig} className="h-[260px] w-full">
        <LineChart
          data={chart.data}
          margin={{ top: 10, right: 10, left: -20, bottom: 0 }}
        >
          <CartesianGrid
            vertical={false}
            strokeDasharray="3 3"
            stroke="#333"
          />
          <XAxis
            dataKey={chart.xKey}
            tickLine={false}
            axisLine={false}
            tickMargin={10}
            tick={{ fill: "#666", fontSize: 12 }}
          />
          <YAxis
            tickLine={false}
            axisLine={false}
            tickMargin={10}
            tick={{ fill: "#666", fontSize: 12 }}
          />
          <ChartTooltip
            content={<ChartTooltipContent indicator="line" />}
          />
          {chart.series.map((s, i) => (
            <Line
              key={s.key}
              type="monotone"
              dataKey={s.key}
              name={s.label}
              stroke={PIE_COLORS[i % PIE_COLORS.length]}
              strokeWidth={2}
              dot={{
                r: 4,
                fill: PIE_COLORS[i % PIE_COLORS.length],
                strokeWidth: 2,
                stroke: "hsl(var(--card))",
              }}
              activeDot={{ r: 6, strokeWidth: 0 }}
            />
          ))}
        </LineChart>
      </ChartContainer>
    );
  }

  if (chart.type === "bar") {
    return (
      <ChartContainer config={seriesConfig} className="h-[260px] w-full">
        <BarChart
          data={chart.data}
          margin={{ top: 5, right: 10, left: -30, bottom: 0 }}
        >
          <CartesianGrid
            vertical={false}
            strokeDasharray="3 3"
            stroke="#333"
          />
          <XAxis
            dataKey={chart.xKey}
            tickLine={false}
            axisLine={false}
            tickMargin={10}
            tick={{ fill: "#666", fontSize: 12 }}
          />
          <YAxis
            tickLine={false}
            axisLine={false}
            tick={{ fill: "#666", fontSize: 12 }}
            allowDecimals={false}
          />
          <ChartTooltip
            cursor={{ fill: "transparent" }}
            content={<ChartTooltipContent hideLabel />}
          />
          {chart.series.map((s, i) => (
            <Bar
              key={s.key}
              dataKey={s.key}
              name={s.label}
              fill={PIE_COLORS[i % PIE_COLORS.length]}
              radius={[6, 6, 6, 6]}
              barSize={60}
            />
          ))}
        </BarChart>
      </ChartContainer>
    );
  }

  // chart.type === "pie"
  return (
    <ChartContainer
      config={pieConfig}
      className="mx-auto aspect-square h-[250px] w-full"
    >
      <PieChart>
        <ChartTooltip
          cursor={false}
          content={<ChartTooltipContent hideLabel />}
        />
        <Pie
          data={chart.data}
          dataKey={chart.valueKey}
          nameKey={chart.nameKey}
          innerRadius={65}
          outerRadius={85}
          paddingAngle={5}
          stroke="none"
        >
          {chart.data.map((entry, index) => (
            <Cell key={`cell-${index}`} fill={entry.color} />
          ))}
        </Pie>
      </PieChart>
    </ChartContainer>
  );
}

// ─── Data table ───────────────────────────────────────────────────────────────

interface DataTableProps {
  definition: ReportDefinition;
  run: ReportRunOut;
}

function DataTable({ definition, run }: DataTableProps) {
  const { rows, totals } = run;
  if (rows.length === 0) return null;

  const dimCols = definition.dimensions;
  const measureCols = definition.measures;

  return (
    <div className="mt-6 overflow-x-auto rounded-xl border border-border/50">
      <table className="w-full text-left text-sm">
        <thead>
          <tr className="border-b border-border/50 bg-muted/30">
            {dimCols.map((dim) => (
              <th
                key={dim}
                className="px-4 py-2.5 text-xs font-semibold text-muted-foreground uppercase tracking-wider"
              >
                {dim.replace(/_/g, " ")}
              </th>
            ))}
            {measureCols.map((m) => (
              <th
                key={m}
                className="px-4 py-2.5 text-xs font-semibold text-muted-foreground uppercase tracking-wider text-right"
              >
                {measureLabel(m)}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, rowIdx) => (
            <tr
              key={rowIdx}
              className="border-b border-border/50 hover:bg-muted/20 transition-colors"
            >
              {dimCols.map((dim) => (
                <td key={dim} className="px-4 py-2.5 text-foreground">
                  {String(row.dimension_values[dim] ?? "—")}
                </td>
              ))}
              {measureCols.map((m) => (
                <td
                  key={m}
                  className="px-4 py-2.5 text-foreground text-right font-mono"
                >
                  {formatMeasureValue(m, row.measure_values[m] ?? 0)}
                </td>
              ))}
            </tr>
          ))}

          {/* Totals row */}
          <tr className="bg-muted/40 font-semibold border-t border-border/50">
            {dimCols.map((dim, i) => (
              <td key={dim} className="px-4 py-2.5 text-foreground">
                {i === 0 ? "Total" : ""}
              </td>
            ))}
            {measureCols.map((m) => (
              <td
                key={m}
                className="px-4 py-2.5 text-foreground text-right font-mono"
              >
                {formatMeasureValue(m, totals.totals[m] ?? 0)}
              </td>
            ))}
          </tr>
        </tbody>
      </table>
    </div>
  );
}

// ─── ReportPreview (main export) ──────────────────────────────────────────────

export function ReportPreview({ reportId, definition }: ReportPreviewProps) {
  const [run, setRun] = useState<ReportRunOut | null>(null);
  const [loading, setLoading] = useState(false);
  const [exporting, setExporting] = useState(false);

  const isCreateMode = reportId === null;

  async function handleRun() {
    if (!reportId) return;
    setLoading(true);
    try {
      const result = await runReport(reportId);
      setRun(result);
    } catch (err: unknown) {
      if (err instanceof AppApiError) {
        toast.error(err.message);
      } else {
        toast.error("Failed to run report");
      }
    } finally {
      setLoading(false);
    }
  }

  async function handleExport() {
    if (!reportId) return;
    setExporting(true);
    try {
      await exportReportCsv(reportId);
      toast.success("CSV export started");
    } catch (err: unknown) {
      if (err instanceof AppApiError) {
        toast.error(err.message);
      } else {
        toast.error("CSV export failed");
      }
    } finally {
      setExporting(false);
    }
  }

  return (
    <Card className="bg-[#f9fafb] dark:bg-[#10100f] border border-border/50 dark:border-none w-full py-5">
      <CardHeader>
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <CardTitle className="text-lg font-bold">Preview</CardTitle>
          <div className="flex flex-wrap items-center gap-2">
            {isCreateMode && (
              <p className="text-xs text-muted-foreground">
                Save the report to preview / export.
              </p>
            )}
            <Button
              size="sm"
              onClick={() => void handleRun()}
              disabled={isCreateMode || loading}
            >
              {loading ? "Running…" : "Run"}
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => void handleExport()}
              disabled={isCreateMode || exporting || run === null}
            >
              {exporting ? "Exporting…" : "Export CSV"}
            </Button>
          </div>
        </div>
      </CardHeader>

      <CardContent>
        {loading && <RunningPlaceholder />}

        {!loading && run === null && (
          <IdlePlaceholder createMode={isCreateMode} />
        )}

        {!loading && run !== null && (
          <>
            <ChartSection definition={definition} run={run} />
            <DataTable definition={definition} run={run} />
          </>
        )}
      </CardContent>
    </Card>
  );
}
