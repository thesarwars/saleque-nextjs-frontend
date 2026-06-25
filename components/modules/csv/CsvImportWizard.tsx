"use client"

import React, { useEffect, useRef, useState } from "react"
import { CheckCircle2, ChevronLeft, Download, Loader2, Upload, XCircle } from "lucide-react"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { previewImport, runImport, resolveJobDownloadUrl } from "@/lib/csvio/api"
import { listCustomFields } from "@/lib/custom-field/api"
import { listPipelines } from "@/lib/pipeline/api"
import { useCsvJobPolling } from "@/hooks/useCsvJobPolling"
import type { ColumnMapping, CsvRecordType, ImportPreviewResponse } from "@/lib/csvio/types"
import { BUILTIN_FIELD_LABELS } from "@/lib/csvio/types"
import type { Pipeline } from "@/lib/pipeline/types"

const RECORD_LABEL: Record<CsvRecordType, string> = {
  leads: "Leads",
  accounts: "Accounts",
  deals: "Deals",
}

const TEMPLATE_ROWS: Record<CsvRecordType, { headers: string; example: string }> = {
  leads: {
    headers: "full_name,email,phone,company_name,title,status,source,deal_potential,linkedin_url,notes",
    example: "Jane Doe,jane@acme.com,+1234567890,Acme Corp,VP Sales,Hot,Referral,50000,https://linkedin.com/in/janedoe,Key contact",
  },
  accounts: {
    headers: "name,region,industry,segment,status,size_employees,revenue,email,phone,website,address",
    example: "Acme Corp,North America,Technology,Enterprise,Active,500,10000000,info@acme.com,+1234567890,https://acme.com,123 Main St",
  },
  deals: {
    headers: "name,amount,currency,priority,source,contact_name,contact_email,pipeline,stage,close_date",
    example: "Enterprise Deal,50000,USD,High,Referral,Jane Doe,jane@acme.com,Sales Pipeline,Proposal,2026-12-31",
  },
}

function downloadTemplate(recordType: CsvRecordType) {
  const { headers, example } = TEMPLATE_ROWS[recordType]
  const csv = [headers, example].join("\n")
  const blob = new Blob([csv], { type: "text/csv" })
  const url = URL.createObjectURL(blob)
  const a = document.createElement("a")
  a.href = url
  a.download = `${recordType}_import_template.csv`
  a.click()
  URL.revokeObjectURL(url)
}

type Step = "upload" | "map" | "options" | "progress"

interface CustomFieldOption {
  id: string
  label: string
}

interface Props {
  open: boolean
  onOpenChange: (v: boolean) => void
  recordType: CsvRecordType
  onSuccess?: () => void
}

export function CsvImportWizard({ open, onOpenChange, recordType, onSuccess }: Props) {
  const [step, setStep] = useState<Step>("upload")
  const [file, setFile] = useState<File | null>(null)
  const [dragging, setDragging] = useState(false)
  const [previewing, setPreviewing] = useState(false)
  const [preview, setPreview] = useState<ImportPreviewResponse | null>(null)
  const [mappings, setMappings] = useState<ColumnMapping[]>([])
  const [dedupeOnMatch, setDedupeOnMatch] = useState<"skip" | "update">("skip")
  const [defaultPipelineId, setDefaultPipelineId] = useState("")
  const [defaultStageId, setDefaultStageId] = useState("")
  const [pipelines, setPipelines] = useState<Pipeline[]>([])
  const [cfOptions, setCfOptions] = useState<CustomFieldOption[]>([])
  const [noHeader, setNoHeader] = useState(false)
  const [jobId, setJobId] = useState<string | null>(null)
  const inputRef = useRef<HTMLInputElement>(null)

  const { job, reset: resetPoll } = useCsvJobPolling(jobId)

  const reset = () => {
    setStep("upload")
    setFile(null)
    setDragging(false)
    setPreviewing(false)
    setPreview(null)
    setMappings([])
    setDedupeOnMatch("skip")
    setNoHeader(false)
    setDefaultPipelineId("")
    setDefaultStageId("")
    setJobId(null)
    resetPoll()
  }

  const handleClose = (v: boolean) => {
    if (!v) reset()
    onOpenChange(v)
  }

  const handleFile = (f: File) => {
    const name = f.name.toLowerCase()
    if (!name.endsWith(".csv") && !name.endsWith(".xlsx")) {
      toast.error("Only .csv and .xlsx files are supported")
      return
    }
    if (name.includes("csv-import-result")) {
      toast.error("This is an import error log, not your original data file. Please upload the file you want to import.")
      return
    }
    if (f.size > 10 * 1024 * 1024) {
      toast.error("File exceeds the 10 MB limit")
      return
    }
    setFile(f)
  }

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault()
    setDragging(false)
    const f = e.dataTransfer.files[0]
    if (f) handleFile(f)
  }

  const handlePreview = async () => {
    if (!file) return
    setPreviewing(true)
    try {
      const result = await previewImport(recordType, file, noHeader)
      setPreview(result)
      setMappings(result.suggested_mappings)
      setStep("map")
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Preview failed")
    } finally {
      setPreviewing(false)
    }
  }

  // Fetch custom fields + pipelines (for deals) once we reach the map step.
  useEffect(() => {
    if (step !== "map") return
    listCustomFields({ appliesTo: recordType.slice(0, -1), limit: 100 })
      .then((list) => {
        setCfOptions(list.items.map((cf) => ({ id: cf.id, label: cf.name })))
      })
      .catch(() => {})
    if (recordType === "deals") {
      listPipelines("deal")
        .then(setPipelines)
        .catch(() => {})
    }
  }, [step, recordType])

  const handleRunImport = async () => {
    if (!preview) return
    setStep("progress")
    try {
      const defaults: Record<string, string> = {}
      if (recordType === "deals") {
        if (defaultPipelineId) defaults.pipeline_id = defaultPipelineId
        if (defaultStageId) defaults.stage_id = defaultStageId
      }
      const res = await runImport(recordType, {
        upload_token: preview.upload_token,
        mappings,
        dedupe: { on_match: dedupeOnMatch },
        defaults,
        no_header: noHeader,
      })
      setJobId(res.job_id)
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to start import")
      setStep("options")
    }
  }

  // Notify parent when job completes with new records.
  useEffect(() => {
    if (job?.status === "completed" && (job.created > 0 || job.updated > 0)) {
      onSuccess?.()
    }
  }, [job?.status, job?.created, job?.updated, onSuccess])

  const selectedPipeline = pipelines.find((p) => p.id === defaultPipelineId)
  const stageOptions = selectedPipeline?.statuses ?? []

  const builtinOptions = Object.entries(BUILTIN_FIELD_LABELS[recordType]).map(
    ([value, label]) => ({ value, label })
  )

  const allTargetOptions = [
    { value: "", label: "— Skip / Ignore —" },
    ...builtinOptions.map((o) => ({ ...o, group: "Built-in fields" })),
    { value: "tags", label: "Tags", group: "Special" },
    ...cfOptions.map((cf) => ({
      value: `cf:${cf.id}`,
      label: cf.label,
      group: "Custom fields",
    })),
  ]

  const setMapping = (column: string, target: string) => {
    setMappings((prev) =>
      prev.map((m) => (m.column === column ? { ...m, target } : m))
    )
  }

  const STEP_LABELS: Record<Step, string> = {
    upload: "1. Upload",
    map: "2. Map Columns",
    options: "3. Options",
    progress: "4. Import",
  }

  const recordLabel = RECORD_LABEL[recordType]

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="max-w-2xl dark:bg-[#1a1a19] dark:border-white/5 max-h-[90vh] flex flex-col">
        <DialogHeader className="shrink-0">
          <DialogTitle className="flex items-center gap-2 text-base font-semibold">
            <Upload className="w-4 h-4" />
            Import {recordLabel}
          </DialogTitle>
          {/* Step indicator */}
          <div className="flex items-center gap-1 pt-1">
            {(["upload", "map", "options", "progress"] as Step[]).map((s, i, arr) => (
              <React.Fragment key={s}>
                <span
                  className={`text-xs font-medium px-2 py-0.5 rounded-full ${
                    step === s
                      ? "bg-primary text-primary-foreground"
                      : "text-muted-foreground"
                  }`}
                >
                  {STEP_LABELS[s]}
                </span>
                {i < arr.length - 1 && (
                  <span className="text-muted-foreground text-xs">›</span>
                )}
              </React.Fragment>
            ))}
          </div>
        </DialogHeader>

        <div className="flex-1 overflow-y-auto scrollbar-thin pr-1 min-h-0">
          {/* ── STEP: Upload ────────────────────────────────────────────── */}
          {step === "upload" && (
            <div className="flex flex-col gap-4 pt-2">
              <div className="flex items-center justify-between px-4 py-3 rounded-lg bg-muted/60 dark:bg-white/5 border border-border/40 dark:border-white/8">
                <div>
                  <p className="text-xs font-semibold text-foreground dark:text-white">
                    CSV / XLSX Template
                  </p>
                  <p className="text-xs text-muted-foreground mt-0.5">
                    Required column:{" "}
                    <code className="font-mono">
                      {recordType === "leads" ? "full_name" : "name"}
                    </code>
                  </p>
                </div>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => downloadTemplate(recordType)}
                  className="gap-1.5 h-8 text-xs dark:border-white/10"
                >
                  <Download className="w-3.5 h-3.5" />
                  Template
                </Button>
              </div>

              <div
                onDragOver={(e) => { e.preventDefault(); setDragging(true) }}
                onDragLeave={() => setDragging(false)}
                onDrop={handleDrop}
                onClick={() => inputRef.current?.click()}
                className={`relative flex flex-col items-center justify-center gap-3 rounded-xl border-2 border-dashed cursor-pointer transition-colors py-12 ${
                  dragging
                    ? "border-primary bg-primary/5"
                    : "border-border/50 dark:border-white/10 hover:border-primary/50 hover:bg-muted/40 dark:hover:bg-white/5"
                }`}
              >
                <input
                  ref={inputRef}
                  type="file"
                  accept=".csv,.xlsx"
                  className="hidden"
                  onChange={(e) => {
                    const f = e.target.files?.[0]
                    if (f) handleFile(f)
                  }}
                />
                <Upload className="w-8 h-8 text-muted-foreground" />
                {file ? (
                  <div className="text-center">
                    <p className="text-sm font-semibold text-foreground dark:text-white">
                      {file.name}
                    </p>
                    <p className="text-xs text-muted-foreground mt-0.5">
                      {(file.size / 1024).toFixed(1)} KB · Click to change
                    </p>
                  </div>
                ) : (
                  <div className="text-center">
                    <p className="text-sm font-medium text-foreground dark:text-white">
                      Drop CSV or XLSX here or click to browse
                    </p>
                    <p className="text-xs text-muted-foreground mt-0.5">
                      Max 10 MB · 10,000 rows · .csv or .xlsx
                    </p>
                  </div>
                )}
              </div>

              <label className="flex items-center gap-2 cursor-pointer select-none text-sm text-muted-foreground hover:text-foreground transition-colors">
                <input
                  type="checkbox"
                  checked={noHeader}
                  onChange={(e) => setNoHeader(e.target.checked)}
                  className="w-4 h-4 rounded accent-primary cursor-pointer"
                />
                File has no header row (use A, B, C… as column labels)
              </label>

              <div className="flex gap-2">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => handleClose(false)}
                  className="flex-1 h-9 dark:border-white/10"
                >
                  Cancel
                </Button>
                <Button
                  type="button"
                  size="sm"
                  onClick={handlePreview}
                  disabled={!file || previewing}
                  className="flex-1 h-9 gap-2"
                >
                  {previewing && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                  {previewing ? "Parsing…" : "Next: Map Columns"}
                </Button>
              </div>
            </div>
          )}

          {/* ── STEP: Map Columns ────────────────────────────────────────── */}
          {step === "map" && preview && (
            <div className="flex flex-col gap-4 pt-2">
              <p className="text-xs text-muted-foreground">
                {preview.columns.length} column{preview.columns.length !== 1 ? "s" : ""} detected.
                Map each CSV column to a {recordLabel.slice(0, -1).toLowerCase()} field.
              </p>

              {/* Sample data preview */}
              {preview.sample_rows.length > 0 && (
                <div className="rounded-lg border border-border/50 dark:border-white/10 overflow-hidden">
                  <div className="overflow-x-auto max-h-40">
                    <table className="w-full text-xs">
                      <thead>
                        <tr className="bg-muted/60 dark:bg-white/5">
                          {preview.columns.map((col, ci) => (
                            <th
                              key={ci}
                              className="px-3 py-2 text-left font-semibold text-foreground dark:text-white whitespace-nowrap border-b border-border/30 dark:border-white/5"
                            >
                              {col}
                            </th>
                          ))}
                        </tr>
                      </thead>
                      <tbody>
                        {preview.sample_rows.slice(0, 3).map((row, i) => (
                          <tr key={i} className="border-b border-border/20 dark:border-white/5 last:border-0">
                            {preview.columns.map((col, ci) => (
                              <td
                                key={ci}
                                className="px-3 py-1.5 text-muted-foreground truncate max-w-[120px]"
                              >
                                {row[col] ?? ""}
                              </td>
                            ))}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {/* Mapping rows */}
              <div className="flex flex-col gap-2">
                {mappings.map(({ column, target }, mi) => (
                  <div
                    key={mi}
                    className="grid grid-cols-2 gap-3 items-center px-3 py-2 rounded-lg bg-muted/30 dark:bg-white/3 border border-border/30 dark:border-white/5"
                  >
                    <span className="text-xs font-medium text-foreground dark:text-white truncate">
                      {column}
                    </span>
                    <select
                      value={target}
                      onChange={(e) => setMapping(column, e.target.value)}
                      className="h-8 px-2 rounded-md border border-border dark:border-white/10 bg-white dark:bg-[#1c1c1b] text-xs text-foreground dark:text-white outline-none cursor-pointer"
                    >
                      {allTargetOptions.map((opt) => (
                        <option key={opt.value} value={opt.value}>
                          {opt.label}
                        </option>
                      ))}
                    </select>
                  </div>
                ))}
              </div>

              <div className="flex gap-2">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => setStep("upload")}
                  className="gap-1 h-9 dark:border-white/10"
                >
                  <ChevronLeft className="w-3.5 h-3.5" />
                  Back
                </Button>
                <Button
                  type="button"
                  size="sm"
                  onClick={() => setStep("options")}
                  className="flex-1 h-9"
                >
                  Next: Options
                </Button>
              </div>
            </div>
          )}

          {/* ── STEP: Options ────────────────────────────────────────────── */}
          {step === "options" && (
            <div className="flex flex-col gap-4 pt-2">
              {/* Dedupe */}
              <div className="flex flex-col gap-2">
                <p className="text-xs font-semibold text-foreground dark:text-white">
                  Duplicate handling
                </p>
                {recordType === "deals" ? (
                  <div className="px-4 py-3 rounded-lg bg-muted/50 dark:bg-white/5 border border-border/30 dark:border-white/5">
                    <p className="text-xs text-muted-foreground">
                      Deals are never deduplicated — all rows are inserted as new deals.
                    </p>
                  </div>
                ) : (
                  <>
                    <div className="flex gap-2">
                      {(["skip", "update"] as const).map((v) => (
                        <button
                          key={v}
                          type="button"
                          onClick={() => setDedupeOnMatch(v)}
                          className={`flex-1 px-3 py-2.5 rounded-lg border text-xs font-medium transition-colors ${
                            dedupeOnMatch === v
                              ? "border-primary bg-primary/10 text-primary"
                              : "border-border dark:border-white/10 text-muted-foreground hover:bg-muted/40"
                          }`}
                        >
                          {v === "skip" ? "Skip duplicates (default)" : "Update existing records"}
                        </button>
                      ))}
                    </div>
                    <p className="text-xs text-muted-foreground">
                      {dedupeOnMatch === "skip"
                        ? "Rows matching an existing record are left untouched and counted as skipped."
                        : "Rows matching an existing record will have their mapped fields updated."}
                    </p>
                  </>
                )}
              </div>

              {/* Deal pipeline/stage defaults */}
              {recordType === "deals" && (
                <div className="flex flex-col gap-2">
                  <p className="text-xs font-semibold text-foreground dark:text-white">
                    Default pipeline & stage
                  </p>
                  <p className="text-xs text-muted-foreground">
                    Used when a row&apos;s pipeline/stage column is empty or unrecognised.
                    If unset, the workspace default pipeline is used.
                  </p>
                  <div className="grid grid-cols-2 gap-3">
                    <select
                      value={defaultPipelineId}
                      onChange={(e) => {
                        setDefaultPipelineId(e.target.value)
                        setDefaultStageId("")
                      }}
                      className="h-9 px-3 rounded-lg border border-border dark:border-white/10 bg-white dark:bg-[#1c1c1b] text-xs text-foreground dark:text-white outline-none cursor-pointer"
                    >
                      <option value="">— Auto (workspace default) —</option>
                      {pipelines.map((p) => (
                        <option key={p.id} value={p.id}>
                          {p.name}
                        </option>
                      ))}
                    </select>
                    <select
                      value={defaultStageId}
                      onChange={(e) => setDefaultStageId(e.target.value)}
                      disabled={!defaultPipelineId || stageOptions.length === 0}
                      className="h-9 px-3 rounded-lg border border-border dark:border-white/10 bg-white dark:bg-[#1c1c1b] text-xs text-foreground dark:text-white outline-none cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      <option value="">— First stage —</option>
                      {stageOptions.map((s) => (
                        <option key={s.id} value={s.id}>
                          {s.name}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              )}

              <div className="flex gap-2">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => setStep("map")}
                  className="gap-1 h-9 dark:border-white/10"
                >
                  <ChevronLeft className="w-3.5 h-3.5" />
                  Back
                </Button>
                <Button
                  type="button"
                  size="sm"
                  onClick={handleRunImport}
                  className="flex-1 h-9"
                >
                  Start Import
                </Button>
              </div>
            </div>
          )}

          {/* ── STEP: Progress ───────────────────────────────────────────── */}
          {step === "progress" && (
            <div className="flex flex-col gap-4 pt-2">
              {(!job || job.status === "pending" || job.status === "running") && (
                <div className="flex flex-col items-center justify-center gap-3 py-10">
                  <Loader2 className="w-8 h-8 animate-spin text-primary" />
                  <div className="text-center">
                    <p className="text-sm font-semibold text-foreground dark:text-white">
                      {job?.status === "running" ? "Importing…" : "Starting import…"}
                    </p>
                    {job && job.total > 0 && (
                      <p className="text-xs text-muted-foreground mt-1">
                        {job.processed} / {job.total} rows processed
                      </p>
                    )}
                  </div>
                  {/* Progress bar */}
                  {job && job.total > 0 && (
                    <div className="w-full max-w-xs rounded-full bg-muted h-1.5 overflow-hidden">
                      <div
                        className="h-full bg-primary transition-all"
                        style={{ width: `${Math.round((job.processed / job.total) * 100)}%` }}
                      />
                    </div>
                  )}
                </div>
              )}

              {job?.status === "completed" && (
                <div className="flex flex-col gap-3">
                  <div className="flex items-center gap-2 px-4 py-3 rounded-lg bg-emerald-500/10 border border-emerald-500/20">
                    <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                    <p className="text-xs font-medium text-emerald-600 dark:text-emerald-400">
                      Import completed
                    </p>
                  </div>

                  <div className="grid grid-cols-4 gap-2">
                    {[
                      { label: "Total", value: job.total, color: "text-foreground dark:text-white" },
                      { label: "Created", value: job.created, color: "text-emerald-500" },
                      { label: "Updated", value: job.updated, color: "text-sky-500" },
                      { label: "Skipped", value: job.skipped, color: "text-muted-foreground" },
                    ].map(({ label, value, color }) => (
                      <div
                        key={label}
                        className="flex flex-col items-center py-3 rounded-lg bg-muted/50 dark:bg-white/5 border border-border/30 dark:border-white/5"
                      >
                        <span className={`text-xl font-bold ${color}`}>{value}</span>
                        <span className="text-xs text-muted-foreground mt-0.5">{label}</span>
                      </div>
                    ))}
                  </div>

                  {job.skipped > 0 && (
                    <div className="flex items-center gap-2 px-4 py-3 rounded-lg bg-amber-500/10 border border-amber-500/20">
                      <XCircle className="w-4 h-4 text-amber-500 shrink-0" />
                      <p className="text-xs text-amber-600 dark:text-amber-400">
                        <span className="font-semibold">{job.skipped} row{job.skipped !== 1 ? "s" : ""} skipped</span>
                        {" — "}matching records already exist. Go back and set{" "}
                        <span className="font-semibold">Options → On duplicate: Update</span>{" "}
                        to overwrite them instead.
                      </p>
                    </div>
                  )}

                  {job.error > 0 && (
                    <div className="flex items-center justify-between px-4 py-3 rounded-lg bg-red-500/10 border border-red-500/20">
                      <div className="flex items-center gap-2">
                        <XCircle className="w-4 h-4 text-red-500 shrink-0" />
                        <p className="text-xs font-medium text-red-600 dark:text-red-400">
                          {job.error} row{job.error !== 1 ? "s" : ""} had errors
                        </p>
                      </div>
                      {job.download_url && (
                        <a
                          href={resolveJobDownloadUrl(job.download_url) ?? "#"}
                          download
                          className="text-xs font-medium text-red-500 hover:underline flex items-center gap-1"
                        >
                          <Download className="w-3.5 h-3.5" />
                          Error log
                        </a>
                      )}
                    </div>
                  )}

                  <div className="flex gap-2">
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={reset}
                      className="flex-1 h-9 dark:border-white/10"
                    >
                      Import Another
                    </Button>
                    <Button
                      type="button"
                      size="sm"
                      onClick={() => handleClose(false)}
                      className="flex-1 h-9"
                    >
                      Done
                    </Button>
                  </div>
                </div>
              )}

              {job?.status === "failed" && (
                <div className="flex flex-col gap-3">
                  <div className="flex items-center gap-2 px-4 py-3 rounded-lg bg-red-500/10 border border-red-500/20">
                    <XCircle className="w-4 h-4 text-red-500 shrink-0" />
                    <p className="text-xs font-medium text-red-600 dark:text-red-400">
                      Import failed: {job.error_message ?? "Unknown error"}
                    </p>
                  </div>
                  <div className="flex gap-2">
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={reset}
                      className="flex-1 h-9 dark:border-white/10"
                    >
                      Try Again
                    </Button>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => handleClose(false)}
                      className="flex-1 h-9 dark:border-white/10"
                    >
                      Close
                    </Button>
                  </div>
                </div>
              )}

            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  )
}
