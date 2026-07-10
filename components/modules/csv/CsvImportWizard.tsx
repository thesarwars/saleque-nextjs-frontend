"use client"

import React, { useEffect, useRef, useState } from "react"
import { CheckCircle2, ChevronLeft, Download, FileSpreadsheet, Loader2, RotateCcw, Upload, XCircle } from "lucide-react"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { discardImport, listCsvJobs, previewImport, retryImport, runImport, resolveJobDownloadUrl, validateImport } from "@/lib/csvio/api"
import { listCustomFields } from "@/lib/custom-field/api"
import { listPipelines } from "@/lib/pipeline/api"
import { useCsvJobPolling } from "@/hooks/useCsvJobPolling"
import type {
  ColumnMapping,
  CsvJob,
  CsvJobStatus,
  CsvRecordType,
  ImportPreviewResponse,
  ImportValidateResponse,
  MappingConfidence,
  SuggestedMapping,
} from "@/lib/csvio/types"
import { loadMapping, saveMapping } from "@/lib/csvio/savedMappings"
import { BUILTIN_FIELD_LABELS } from "@/lib/csvio/types"
import type { Pipeline } from "@/lib/pipeline/types"

const RECORD_LABEL: Record<CsvRecordType, string> = {
  leads: "Leads",
  accounts: "Accounts",
  deals: "Deals",
}

// The step body scrolls; the Back/Next row stays pinned to the bottom of it.
const STEP_FOOTER =
  "sticky bottom-0 z-10 flex gap-2 bg-background dark:bg-[#1a1a19] pt-3 pb-1"

/**
 * How a field got its column: the engine's confidence, the user's own pick, or
 * a mapping they confirmed last time for this same file shape.
 */
type FieldSource = MappingConfidence | "manual" | "saved"

type BadgeTone = "confident" | "confirm" | "manual" | "saved"

/**
 * Green means the header named the field, so the suggestion can stand.
 * Amber means the engine guessed — from a typo, or from the cell values alone
 * on a headerless file — and the user should look before importing.
 */
const SOURCE_TONE: Record<FieldSource, BadgeTone> = {
  exact: "confident",
  high: "confident",
  medium: "confirm",
  low: "confirm",
  unmapped: "confirm",
  manual: "manual",
  saved: "saved",
}

const TONE_STYLES: Record<BadgeTone, { row: string; icon: string; badge: string; select: string }> = {
  confident: {
    row: "bg-emerald-500/5 border-emerald-500/30",
    icon: "text-emerald-500",
    badge: "text-emerald-600 dark:text-emerald-400 border-emerald-500/40 bg-emerald-500/10",
    select: "border-emerald-500/30",
  },
  confirm: {
    row: "bg-amber-500/5 border-amber-500/30",
    icon: "text-amber-500",
    badge: "text-amber-600 dark:text-amber-400 border-amber-500/40 bg-amber-500/10",
    select: "border-amber-500/30",
  },
  manual: {
    row: "bg-sky-500/5 border-sky-500/30",
    icon: "text-sky-500",
    badge: "text-sky-600 dark:text-sky-400 border-sky-500/40 bg-sky-500/10",
    select: "border-sky-500/30",
  },
  saved: {
    row: "bg-violet-500/5 border-violet-500/30",
    icon: "text-violet-500",
    badge: "text-violet-600 dark:text-violet-400 border-violet-500/40 bg-violet-500/10",
    select: "border-violet-500/30",
  },
}

const SOURCE_LABEL: Record<FieldSource, string> = {
  exact: "Auto",
  high: "Auto",
  medium: "Confirm",
  low: "Confirm",
  unmapped: "Confirm",
  manual: "Manual",
  saved: "Saved",
}

/**
 * Invert the engine's column->target proposals into the field-centric state the
 * mapping UI holds. The backend already resolves conflicts, so the first
 * proposal for a target is the only one.
 */
function suggestionsToState(suggestions: SuggestedMapping[]) {
  const columns: Record<string, string> = {}
  const sources: Record<string, FieldSource> = {}
  for (const m of suggestions) {
    if (m.target && !columns[m.target]) {
      columns[m.target] = m.column
      sources[m.target] = m.confidence
    }
  }
  return { columns, sources }
}

const SOURCE_TITLE: Record<FieldSource, string> = {
  exact: "The column header matches this field exactly.",
  high: "The column header contains this field's name.",
  medium: "The header looks like a typo of this field — please confirm.",
  low: "Guessed from the column's values, not its header — please confirm.",
  unmapped: "Please confirm this mapping.",
  manual: "You chose this column.",
  saved: "You mapped this column last time you imported this file.",
}

const TEMPLATE_ROWS: Record<CsvRecordType, { headers: string; example: string }> = {
  leads: {
    headers: "first_name,last_name,email,phone,company_name,title,status,source,deal_potential,linkedin_url,notes",
    example: "Jane,Doe,jane@acme.com,+1234567890,Acme Corp,VP Sales,Hot,Referral,50000,https://linkedin.com/in/janedoe,Key contact",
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

function formatFileSize(bytes: number): string {
  if (bytes >= 1024 * 1024) return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
  return `${(bytes / 1024).toFixed(1)} KB`
}

const JOB_STATUS_STYLES: Record<CsvJobStatus, string> = {
  completed: "text-emerald-600 dark:text-emerald-400 border-emerald-500/40 bg-emerald-500/10",
  failed: "text-red-600 dark:text-red-400 border-red-500/40 bg-red-500/10",
  running: "text-amber-600 dark:text-amber-400 border-amber-500/40 bg-amber-500/10",
  pending: "text-muted-foreground border-border/40 bg-muted/40",
}

function jobSummary(j: CsvJob): string {
  const parts = [`${j.total.toLocaleString()} rows`]
  if (j.created) parts.push(`${j.created.toLocaleString()} created`)
  if (j.updated) parts.push(`${j.updated.toLocaleString()} updated`)
  if (j.skipped) parts.push(`${j.skipped.toLocaleString()} skipped`)
  if (j.error) parts.push(`${j.error.toLocaleString()} errors`)
  return parts.join(" · ")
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

type Step = "upload" | "map" | "options" | "validate" | "progress"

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
  // target field -> CSV column. The fields are fixed per record type; the CSV
  // columns vary file by file, so each field row gets a column dropdown.
  const [fieldColumns, setFieldColumns] = useState<Record<string, string>>({})
  // target field -> how it got mapped: the engine's confidence, or "manual"
  // once the user has picked the column themselves.
  const [fieldSources, setFieldSources] = useState<Record<string, FieldSource>>({})
  // True when this file's headers match a mapping the user confirmed before.
  const [recognizedFormat, setRecognizedFormat] = useState(false)
  // Display name for the import, prefilled with the uploaded file's name and
  // editable on the Options step.
  const [importName, setImportName] = useState("")
  const [dedupeOnMatch, setDedupeOnMatch] = useState<"skip" | "update">("skip")
  const [defaultPipelineId, setDefaultPipelineId] = useState("")
  const [defaultStageId, setDefaultStageId] = useState("")
  const [pipelines, setPipelines] = useState<Pipeline[]>([])
  const [cfOptions, setCfOptions] = useState<CustomFieldOption[]>([])
  const [noHeader, setNoHeader] = useState(false)
  const [jobId, setJobId] = useState<string | null>(null)
  // Past imports of this record type, listed on the Upload step.
  const [recentJobs, setRecentJobs] = useState<CsvJob[]>([])
  // Validate step: backend dry-run result + the user's fixes.
  const [validation, setValidation] = useState<ImportValidateResponse | null>(null)
  const [validating, setValidating] = useState(false)
  // {row: {csv_column: replacement}} — sent to both validate and run.
  const [rowEdits, setRowEdits] = useState<Record<number, Record<string, string>>>({})
  const [deletedRows, setDeletedRows] = useState<number[]>([])
  // Issue rows currently check-marked for bulk deletion.
  const [markedRows, setMarkedRows] = useState<Set<number>>(new Set())
  const inputRef = useRef<HTMLInputElement>(null)

  const { job, reset: resetPoll } = useCsvJobPolling(jobId)

  useEffect(() => {
    if (!open || step !== "upload") return
    listCsvJobs({ kind: "import", recordType, limit: 5 })
      .then(setRecentJobs)
      .catch(() => setRecentJobs([]))
  }, [open, step, recordType])

  const reset = () => {
    setStep("upload")
    setFile(null)
    setDragging(false)
    setPreviewing(false)
    setPreview(null)
    setFieldColumns({})
    setFieldSources({})
    setRecognizedFormat(false)
    setImportName("")
    setDedupeOnMatch("skip")
    setNoHeader(false)
    setDefaultPipelineId("")
    setDefaultStageId("")
    setJobId(null)
    setValidation(null)
    setValidating(false)
    setRowEdits({})
    setDeletedRows([])
    setMarkedRows(new Set())
    resetPoll()
  }

  const handleClose = (v: boolean) => {
    if (!v) {
      // Abandoning after preview but before running: release the uploaded
      // file right away so it stops counting against the storage quota.
      if (preview && !jobId) {
        discardImport(recordType, preview.upload_token).catch(() => {})
      }
      reset()
    }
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

  const handlePreview = async (sheet?: string | null) => {
    if (!file) return
    setPreviewing(true)
    try {
      const result = await previewImport(recordType, file, noHeader, sheet)
      // Re-previewing replaces an earlier upload — release the old one.
      if (preview && preview.upload_token !== result.upload_token) {
        discardImport(recordType, preview.upload_token).catch(() => {})
      }
      setPreview(result)
      // Invert the suggested column->target mappings; first suggestion wins
      // when several columns point at the same field.
      // A mapping the user confirmed for this exact file shape beats anything
      // the engine can infer from headers and values.
      const saved = loadMapping(recordType, result.columns)
      if (saved) {
        setFieldColumns(saved)
        setFieldSources(
          Object.fromEntries(Object.keys(saved).map((t) => [t, "saved" as const]))
        )
      } else {
        const { columns, sources } = suggestionsToState(result.suggested_mappings)
        setFieldColumns(columns)
        setFieldSources(sources)
      }
      setRecognizedFormat(Boolean(saved))
      setImportName(file.name)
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

  // Rebuild the per-column mapping list the API expects from the
  // field->column selections; unassigned columns are skipped ("").
  const buildMappings = (): ColumnMapping[] => {
    if (!preview) return []
    const columnTargets: Record<string, string> = {}
    for (const [target, column] of Object.entries(fieldColumns)) {
      if (column) columnTargets[column] = target
    }
    return preview.columns.map((column) => ({
      column,
      target: columnTargets[column] ?? "",
    }))
  }

  const buildDefaults = (): Record<string, string> => {
    const defaults: Record<string, string> = {}
    if (recordType === "deals") {
      if (defaultPipelineId) defaults.pipeline_id = defaultPipelineId
      if (defaultStageId) defaults.stage_id = defaultStageId
    }
    return defaults
  }

  // Backend dry-run over ALL rows (mapped columns only). Explicit args so a
  // caller that just changed edits/deletions state isn't racing setState.
  const runValidation = async (
    edits: Record<number, Record<string, string>>,
    deleted: number[]
  ) => {
    if (!preview) return
    setValidating(true)
    try {
      const result = await validateImport(recordType, {
        upload_token: preview.upload_token,
        mappings: buildMappings(),
        no_header: noHeader,
        sheet: preview.sheet,
        defaults: buildDefaults(),
        row_edits: edits,
        deleted_rows: deleted,
      })
      setValidation(result)
      // Old marks may point at rows no longer listed — never carry them over.
      setMarkedRows(new Set())
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Validation failed")
      setStep("options")
    } finally {
      setValidating(false)
    }
  }

  // Run a failed import again with the file and mapping it already has. The job
  // keeps its id, so the progress step polls the same row.
  const [retryingJobId, setRetryingJobId] = useState<string | null>(null)

  const handleRetry = async (job: CsvJob) => {
    setRetryingJobId(job.id)
    try {
      const res = await retryImport(recordType, job.id)
      setJobId(res.job_id)
      setStep("progress")
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not retry the import")
    } finally {
      setRetryingJobId(null)
    }
  }

  const handleRunImport = async () => {
    if (!preview) return
    setStep("progress")
    try {
      const res = await runImport(recordType, {
        upload_token: preview.upload_token,
        mappings: buildMappings(),
        name: importName.trim() || file?.name || null,
        dedupe: { on_match: dedupeOnMatch },
        defaults: buildDefaults(),
        no_header: noHeader,
        // Whatever the preview read, the import must read too.
        sheet: preview.sheet,
        row_edits: rowEdits,
        deleted_rows: deletedRows,
      })
      setJobId(res.job_id)
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to start import")
      setStep("validate")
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

  const fieldRows = [
    ...builtinOptions,
    { value: "tags", label: "Tags" },
    ...cfOptions.map((cf) => ({ value: `cf:${cf.id}`, label: cf.label })),
  ]

  // Columns no field claims. They are ignored on import, so say so rather than
  // letting the user assume their data went somewhere.
  const mappedColumns = new Set(Object.values(fieldColumns))
  const ignoredColumns = (preview?.columns ?? []).filter((c) => !mappedColumns.has(c))

  const resetToSuggestions = () => {
    if (!preview) return
    const { columns, sources } = suggestionsToState(preview.suggested_mappings)
    setFieldColumns(columns)
    setFieldSources(sources)
    setRecognizedFormat(false)
  }

  // The mapping the user confirmed is the best evidence for this file shape.
  const rememberMapping = () => {
    if (preview) saveMapping(recordType, preview.columns, fieldColumns)
  }

  // Assign a CSV column to a field. A column can feed only one field (the API
  // maps per column), so picking a column already used elsewhere steals it.
  // Any assignment made here counts as manual.
  const setFieldColumn = (target: string, column: string) => {
    const stolenFrom = Object.keys(fieldColumns).filter(
      (key) => column && key !== target && fieldColumns[key] === column
    )
    setFieldColumns((prev) => {
      const next = { ...prev }
      for (const key of stolenFrom) delete next[key]
      if (column) next[target] = column
      else delete next[target]
      return next
    })
    setFieldSources((prev) => {
      const next = { ...prev }
      for (const key of stolenFrom) delete next[key]
      if (column) next[target] = "manual"
      else delete next[target]
      return next
    })
  }

  const STEP_LABELS: Record<Step, string> = {
    upload: "1. Upload",
    map: "2. Map Columns",
    options: "3. Options",
    validate: "4. Validate Data",
    progress: "5. Import",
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
            {(["upload", "map", "options", "validate", "progress"] as Step[]).map((s, i, arr) => (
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
                    Required column{recordType === "leads" ? "s" : ""}:{" "}
                    <code className="font-mono">
                      {recordType === "leads" ? "first_name, last_name" : "name"}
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
                      {formatFileSize(file.size)} · Click to change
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

              {/* Previously imported files for this record type */}
              {recentJobs.length > 0 && (
                <div className="flex flex-col gap-1.5">
                  <p className="text-xs font-semibold text-foreground dark:text-white">
                    Recent imports
                  </p>
                  <div className="flex flex-col gap-1 max-h-40 overflow-y-auto pr-1">
                    {recentJobs.map((j) => {
                      const errorLogUrl =
                        j.status === "completed" ? resolveJobDownloadUrl(j.download_url) : null
                      return (
                        <div
                          key={j.id}
                          className="flex items-center gap-2.5 px-3 py-2 rounded-lg bg-muted/30 dark:bg-white/3 border border-border/30 dark:border-white/5"
                        >
                          <FileSpreadsheet className="w-4 h-4 shrink-0 text-muted-foreground" />
                          <div className="min-w-0 flex-1">
                            <p className="text-xs font-medium text-foreground dark:text-white truncate">
                              {j.name ?? `${recordLabel} import`}
                            </p>
                            <p className="text-[10px] text-muted-foreground truncate">
                              {new Date(j.created_at).toLocaleDateString(undefined, {
                                day: "numeric",
                                month: "short",
                                year: "numeric",
                              })}{" "}
                              · {jobSummary(j)}
                            </p>
                          </div>
                          {errorLogUrl && (
                            <a
                              href={errorLogUrl}
                              download
                              onClick={(e) => e.stopPropagation()}
                              title="Download outcome log"
                              className="shrink-0 p-1 rounded-md text-muted-foreground hover:text-foreground hover:bg-muted/60 dark:hover:bg-white/10 transition-colors"
                            >
                              <Download className="w-3.5 h-3.5" />
                            </a>
                          )}
                          {j.can_retry && (
                            <button
                              type="button"
                              onClick={() => handleRetry(j)}
                              disabled={retryingJobId === j.id}
                              title={
                                j.error_message
                                  ? `Retry — previously failed: ${j.error_message}`
                                  : "Run this import again with the same file and mapping"
                              }
                              className="shrink-0 flex items-center gap-1 px-1.5 py-0.5 rounded-md text-[10px] font-semibold text-muted-foreground hover:text-foreground hover:bg-muted/60 dark:hover:bg-white/10 transition-colors disabled:opacity-50"
                            >
                              {retryingJobId === j.id ? (
                                <Loader2 className="w-3 h-3 animate-spin" />
                              ) : (
                                <RotateCcw className="w-3 h-3" />
                              )}
                              Retry
                            </button>
                          )}
                          <span
                            className={`shrink-0 text-[10px] font-semibold px-1.5 py-0.5 rounded-full border capitalize ${JOB_STATUS_STYLES[j.status]}`}
                          >
                            {j.status}
                          </span>
                        </div>
                      )
                    })}
                  </div>
                </div>
              )}

              <div className={STEP_FOOTER}>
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
                  onClick={() => handlePreview()}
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
              <div className="flex items-start justify-between gap-3">
                <p className="text-xs text-muted-foreground">
                  {preview.columns.length} column{preview.columns.length !== 1 ? "s" : ""} detected.
                  Pick the CSV column for each {recordLabel.slice(0, -1).toLowerCase()} field —
                  unassigned columns are ignored.
                </p>
                <button
                  type="button"
                  onClick={resetToSuggestions}
                  className="shrink-0 text-[11px] font-semibold text-muted-foreground hover:text-foreground dark:hover:text-white underline underline-offset-2"
                >
                  Reset to suggestions
                </button>
              </div>

              {preview.sheets.length > 1 && (
                <div className="flex items-center gap-2">
                  <span className="text-xs text-muted-foreground whitespace-nowrap">Sheet:</span>
                  <select
                    value={preview.sheet ?? ""}
                    disabled={previewing}
                    onChange={(e) => handlePreview(e.target.value)}
                    aria-label="Worksheet to import"
                    className="h-8 rounded-md border border-input bg-background px-2 text-xs text-foreground focus:outline-none focus:ring-1 focus:ring-ring dark:border-white/10 disabled:opacity-50"
                  >
                    {preview.sheets.map((name) => (
                      <option key={name} value={name}>{name}</option>
                    ))}
                  </select>
                  {previewing && <Loader2 className="w-3.5 h-3.5 animate-spin text-muted-foreground" />}
                </div>
              )}

              {recognizedFormat && (
                <div className="flex items-center gap-2 px-3 py-2 rounded-lg border border-violet-500/30 bg-violet-500/5">
                  <CheckCircle2 className="w-3.5 h-3.5 shrink-0 text-violet-500" />
                  <p className="text-xs text-violet-700 dark:text-violet-300">
                    We recognised this file format and re-applied the mapping you confirmed last time.
                  </p>
                </div>
              )}

              {/* Nothing matched. Far more likely the wrong file than a naming
                  quirk, so say so plainly and offer the template. */}
              {Object.keys(fieldColumns).length === 0 && (
                <div className="flex flex-col gap-1.5 px-3 py-2.5 rounded-lg border border-amber-500/30 bg-amber-500/5">
                  <p className="text-xs font-semibold text-amber-700 dark:text-amber-300">
                    None of these columns look like {recordLabel.toLowerCase()}.
                  </p>
                  <p className="text-xs text-amber-700/80 dark:text-amber-300/80">
                    Check you picked the right file
                    {preview.sheets.length > 1 ? " and the right sheet" : ""}, map the columns by
                    hand below, or{" "}
                    <button
                      type="button"
                      onClick={() => downloadTemplate(recordType)}
                      className="underline underline-offset-2 font-semibold"
                    >
                      download the template
                    </button>
                    .
                  </p>
                </div>
              )}

              {ignoredColumns.length > 0 && (
                <div className="flex flex-wrap items-center gap-1.5 px-3 py-2 rounded-lg bg-muted/40 dark:bg-white/3 border border-border/40 dark:border-white/5">
                  <span className="text-[11px] font-medium text-muted-foreground mr-1">
                    Ignored ({ignoredColumns.length}):
                  </span>
                  {ignoredColumns.map((col) => (
                    <span
                      key={col}
                      title="No field is mapped to this column, so it will not be imported."
                      className="text-[10px] font-medium px-1.5 py-0.5 rounded-full border border-border/60 dark:border-white/10 text-muted-foreground bg-background dark:bg-white/5"
                    >
                      {col}
                    </span>
                  ))}
                </div>
              )}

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

              {/* Mapping rows — fixed fields on the left, file columns in the
                  dropdown. Coloured by how sure the mapping is: green = the
                  header named the field, amber = guessed, blue = you chose it. */}
              <div className="flex flex-col gap-2">
                {fieldRows.map(({ value, label }) => {
                  const source = fieldColumns[value] ? fieldSources[value] ?? "manual" : null
                  const tone = source ? TONE_STYLES[SOURCE_TONE[source]] : null
                  return (
                    <div
                      key={value}
                      className={`grid grid-cols-2 gap-3 items-center px-3 py-2 rounded-lg border transition-colors ${
                        tone
                          ? tone.row
                          : "bg-muted/30 dark:bg-white/3 border-border/30 dark:border-white/5"
                      }`}
                    >
                      <span className="flex items-center gap-1.5 text-xs font-medium text-foreground dark:text-white min-w-0">
                        {source && tone && (
                          <CheckCircle2 className={`w-3.5 h-3.5 shrink-0 ${tone.icon}`} />
                        )}
                        <span className="truncate">{label}</span>
                        {source && tone && (
                          <span
                            title={SOURCE_TITLE[source]}
                            className={`ml-auto mr-1 shrink-0 text-[10px] font-semibold px-1.5 py-0.5 rounded-full border ${tone.badge}`}
                          >
                            {SOURCE_LABEL[source]}
                          </span>
                        )}
                      </span>
                      <select
                        value={fieldColumns[value] ?? ""}
                        onChange={(e) => setFieldColumn(value, e.target.value)}
                        className={`h-8 px-2 rounded-md border bg-white dark:bg-[#1c1c1b] text-xs outline-none cursor-pointer transition-colors ${
                          tone
                            ? `${tone.select} font-medium`
                            : "border-border dark:border-white/10 text-foreground dark:text-white"
                        }`}
                      >
                        <option value="">— None —</option>
                        {preview.columns.map((col) => (
                          <option key={col} value={col}>
                            {col}
                          </option>
                        ))}
                      </select>
                    </div>
                  )
                })}
              </div>

              <div className={STEP_FOOTER}>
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
                  onClick={() => {
                    rememberMapping()
                    setStep("options")
                  }}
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
              {/* File summary — editable name + detected facts */}
              <div className="flex flex-col gap-2 px-4 py-3 rounded-lg bg-muted/50 dark:bg-white/5 border border-border/30 dark:border-white/5">
                <label
                  htmlFor="csv-import-name"
                  className="text-xs font-semibold text-foreground dark:text-white"
                >
                  File name
                </label>
                <input
                  id="csv-import-name"
                  type="text"
                  value={importName}
                  onChange={(e) => setImportName(e.target.value)}
                  placeholder={file?.name ?? "Import name"}
                  className="h-9 px-3 rounded-lg border border-border dark:border-white/10 bg-white dark:bg-[#1c1c1b] text-xs font-medium text-foreground dark:text-white outline-none focus:border-primary/50 transition-colors"
                />
                <div className="grid grid-cols-4 gap-2 pt-1">
                  {[
                    {
                      label: "Type",
                      value: file?.name.toLowerCase().endsWith(".xlsx") ? "XLSX" : "CSV",
                    },
                    { label: "Size", value: file ? formatFileSize(file.size) : "—" },
                    {
                      label: "Rows",
                      value: preview?.total_rows != null ? preview.total_rows.toLocaleString() : "—",
                    },
                    {
                      label: "Columns mapped",
                      // Distinct CSV columns assigned to a field (steal logic
                      // keeps each column on at most one field).
                      value: preview
                        ? `${Object.values(fieldColumns).filter(Boolean).length} / ${preview.columns.length}`
                        : "—",
                    },
                  ].map(({ label, value }) => (
                    <div
                      key={label}
                      className="flex flex-col items-center py-2 rounded-lg bg-white dark:bg-[#1c1c1b] border border-border/30 dark:border-white/5"
                    >
                      <span className="text-sm font-bold text-foreground dark:text-white">
                        {value}
                      </span>
                      <span className="text-[10px] text-muted-foreground mt-0.5">{label}</span>
                    </div>
                  ))}
                </div>
              </div>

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

              <div className={STEP_FOOTER}>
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
                  onClick={() => {
                    setStep("validate")
                    runValidation(rowEdits, deletedRows)
                  }}
                  className="flex-1 h-9"
                >
                  Next: Validate Data
                </Button>
              </div>
            </div>
          )}

          {/* ── STEP: Validate Data ──────────────────────────────────────── */}
          {step === "validate" && (
            <div className="flex flex-col gap-4 pt-2">
              {validating && (
                <div className="flex flex-col items-center justify-center gap-3 py-10">
                  <Loader2 className="w-8 h-8 animate-spin text-primary" />
                  <p className="text-sm font-semibold text-foreground dark:text-white">
                    Validating {preview?.total_rows?.toLocaleString() ?? ""} rows…
                  </p>
                  <p className="text-xs text-muted-foreground">
                    Only mapped columns are checked.
                  </p>
                </div>
              )}

              {!validating && validation && (
                <>
                  {/* Summary tiles */}
                  <div className="grid grid-cols-5 gap-2">
                    {[
                      { label: "Rows", value: validation.total_rows, tone: "" },
                      { label: "Valid", value: validation.valid_rows, tone: "text-emerald-500" },
                      { label: "With issues", value: validation.issue_rows, tone: validation.issue_rows ? "text-amber-500" : "" },
                      { label: "Duplicates", value: validation.duplicate_rows, tone: validation.duplicate_rows ? "text-sky-500" : "" },
                      { label: "Removed", value: deletedRows.length, tone: deletedRows.length ? "text-red-400" : "" },
                    ].map(({ label, value, tone }) => (
                      <div
                        key={label}
                        className="flex flex-col items-center py-2 rounded-lg bg-muted/40 dark:bg-white/5 border border-border/30 dark:border-white/5"
                      >
                        <span className={`text-sm font-bold text-foreground dark:text-white ${tone}`}>
                          {value.toLocaleString()}
                        </span>
                        <span className="text-[10px] text-muted-foreground mt-0.5">{label}</span>
                      </div>
                    ))}
                  </div>

                  {/* Required field missing from the mapping entirely */}
                  {validation.missing_required.length > 0 && (
                    <div className="flex items-center justify-between gap-3 px-3 py-2.5 rounded-lg bg-red-500/10 border border-red-500/30">
                      <p className="text-xs text-red-500 dark:text-red-400">
                        Required field{validation.missing_required.length > 1 ? "s" : ""}{" "}
                        <span className="font-semibold">{validation.missing_required.join(", ")}</span>{" "}
                        {validation.missing_required.length > 1 ? "are" : "is"} not mapped — every row would fail.
                      </p>
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => setStep("map")}
                        className="h-7 text-xs shrink-0 dark:border-white/10"
                      >
                        Fix mapping
                      </Button>
                    </div>
                  )}

                  {/* Duplicate pre-check: informational — resolved by the
                      Options dedupe choice at import time, not fixable here. */}
                  {validation.duplicate_rows > 0 && (
                    <div className="px-3 py-2.5 rounded-lg bg-sky-500/10 border border-sky-500/30">
                      <p className="text-xs text-sky-600 dark:text-sky-400">
                        <span className="font-semibold">
                          {validation.duplicate_rows.toLocaleString()} row
                          {validation.duplicate_rows !== 1 ? "s" : ""}
                        </span>{" "}
                        match{validation.duplicate_rows === 1 ? "es" : ""} existing{" "}
                        {recordType === "leads" ? "leads (by email, or name when no email)" : "records (by name)"} —{" "}
                        {dedupeOnMatch === "skip"
                          ? "they will be skipped, not re-imported."
                          : "their fields will be updated with the file's values."}{" "}
                        Change this on the Options step.
                      </p>
                    </div>
                  )}

                  {validation.issue_rows === 0 ? (
                    <div className="flex flex-col items-center gap-2 py-8 rounded-lg bg-emerald-500/5 border border-emerald-500/20">
                      <CheckCircle2 className="w-8 h-8 text-emerald-500" />
                      <p className="text-sm font-semibold text-foreground dark:text-white">
                        All {validation.total_rows.toLocaleString()} rows look good
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {validation.duplicate_rows > 0
                          ? `${(validation.total_rows - validation.duplicate_rows).toLocaleString()} new · ${validation.duplicate_rows.toLocaleString()} ${dedupeOnMatch === "skip" ? "will be skipped as duplicates" : "existing will be updated"}.`
                          : "Ready to import."}
                      </p>
                    </div>
                  ) : (
                    <>
                      {/* Bulk actions over the issue list */}
                      <div className="flex items-center justify-between gap-2">
                        <label className="flex items-center gap-2 text-xs text-muted-foreground cursor-pointer select-none">
                          <input
                            type="checkbox"
                            checked={
                              markedRows.size > 0 &&
                              markedRows.size === validation.issues.length
                            }
                            onChange={(e) =>
                              setMarkedRows(
                                e.target.checked
                                  ? new Set(validation.issues.map((i) => i.row))
                                  : new Set()
                              )
                            }
                            className="w-3.5 h-3.5 rounded accent-primary cursor-pointer"
                          />
                          Select all ({validation.issues.length})
                        </label>
                        <div className="flex items-center gap-2">
                          {deletedRows.length > 0 && (
                            <button
                              type="button"
                              onClick={() => {
                                setDeletedRows([])
                                runValidation(rowEdits, [])
                              }}
                              className="text-xs text-muted-foreground hover:text-foreground underline underline-offset-2"
                            >
                              Restore {deletedRows.length} removed
                            </button>
                          )}
                          <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            disabled={markedRows.size === 0}
                            onClick={() => {
                              const next = [...new Set([...deletedRows, ...markedRows])]
                              setDeletedRows(next)
                              setMarkedRows(new Set())
                              runValidation(rowEdits, next)
                            }}
                            className="h-7 gap-1.5 text-xs text-red-500 dark:border-white/10 disabled:text-muted-foreground"
                          >
                            <XCircle className="w-3.5 h-3.5" />
                            Delete selected{markedRows.size > 0 ? ` (${markedRows.size})` : ""}
                          </Button>
                        </div>
                      </div>

                      {/* Issue rows: fix cells inline or mark for deletion */}
                      <div className="flex flex-col gap-2 max-h-72 overflow-y-auto pr-1">
                        {validation.issues.map((issue) => (
                          <div
                            key={issue.row}
                            className={`flex flex-col gap-2 px-3 py-2.5 rounded-lg border transition-colors ${
                              markedRows.has(issue.row)
                                ? "bg-red-500/5 border-red-500/30"
                                : "bg-muted/30 dark:bg-white/3 border-border/30 dark:border-white/5"
                            }`}
                          >
                            <div className="flex items-center gap-2">
                              <input
                                type="checkbox"
                                checked={markedRows.has(issue.row)}
                                onChange={(e) =>
                                  setMarkedRows((prev) => {
                                    const next = new Set(prev)
                                    if (e.target.checked) next.add(issue.row)
                                    else next.delete(issue.row)
                                    return next
                                  })
                                }
                                className="w-3.5 h-3.5 rounded accent-primary cursor-pointer"
                              />
                              <span className="text-xs font-semibold text-foreground dark:text-white">
                                Row {issue.row}
                              </span>
                              <span className="ml-auto flex gap-1">
                                {issue.errors.some((e) => e.severity === "error") && (
                                  <span className="text-[10px] font-semibold px-1.5 py-0.5 rounded-full border text-red-500 border-red-500/40 bg-red-500/10">
                                    will fail
                                  </span>
                                )}
                                {issue.errors.some((e) => e.severity === "warning") && (
                                  <span className="text-[10px] font-semibold px-1.5 py-0.5 rounded-full border text-amber-500 border-amber-500/40 bg-amber-500/10">
                                    warning
                                  </span>
                                )}
                              </span>
                            </div>
                            {issue.errors.map((err, ei) => {
                              const current =
                                rowEdits[issue.row]?.[err.column] ?? issue.values[err.column] ?? ""
                              return (
                                <div key={ei} className="flex flex-col gap-1 pl-5">
                                  <p
                                    className={`text-[11px] ${
                                      err.severity === "error" ? "text-red-500 dark:text-red-400" : "text-amber-600 dark:text-amber-400"
                                    }`}
                                  >
                                    {err.column ? <span className="font-semibold">{err.column}: </span> : null}
                                    {err.message}
                                  </p>
                                  {err.column && (
                                    <input
                                      type="text"
                                      value={current}
                                      onChange={(e) =>
                                        setRowEdits((prev) => ({
                                          ...prev,
                                          [issue.row]: {
                                            ...prev[issue.row],
                                            [err.column]: e.target.value,
                                          },
                                        }))
                                      }
                                      placeholder={`Fix ${err.column}…`}
                                      className="h-8 px-2 rounded-md border border-border dark:border-white/10 bg-white dark:bg-[#1c1c1b] text-xs text-foreground dark:text-white outline-none focus:border-primary/50"
                                    />
                                  )}
                                </div>
                              )
                            })}
                          </div>
                        ))}
                      </div>

                      {validation.truncated && (
                        <p className="text-[11px] text-muted-foreground">
                          Showing the first {validation.issues.length} rows with issues — fix or
                          remove these, then re-validate to see the rest.
                        </p>
                      )}

                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => runValidation(rowEdits, deletedRows)}
                        className="h-8 text-xs dark:border-white/10 self-start"
                      >
                        Re-validate
                      </Button>
                    </>
                  )}

                  <div className={STEP_FOOTER}>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => setStep("options")}
                      className="gap-1 h-9 dark:border-white/10"
                    >
                      <ChevronLeft className="w-3.5 h-3.5" />
                      Back
                    </Button>
                    <Button
                      type="button"
                      size="sm"
                      onClick={handleRunImport}
                      disabled={validation.missing_required.length > 0 || validation.total_rows === 0}
                      className="flex-1 h-9"
                    >
                      {validation.issue_rows > 0
                        ? `Import Anyway (${validation.issue_rows.toLocaleString()} issue row${validation.issue_rows !== 1 ? "s" : ""})`
                        : "Start Import"}
                    </Button>
                  </div>
                </>
              )}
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
                  {/* The job runs server-side — closing the wizard doesn't
                      stop it, and the completion notification lands anywhere
                      in the app. */}
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      handleClose(false)
                      toast.info(
                        "Import continues in the background — you'll get a notification when it's done."
                      )
                    }}
                    className="h-8 text-xs dark:border-white/10"
                  >
                    Run in background
                  </Button>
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
