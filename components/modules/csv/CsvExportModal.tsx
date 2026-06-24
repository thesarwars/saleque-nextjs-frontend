"use client"

import { useEffect, useState } from "react"
import { CheckCircle2, Download, Loader2, XCircle } from "lucide-react"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { exportRecords, resolveJobDownloadUrl } from "@/lib/csvio/api"
import { useCsvJobPolling } from "@/hooks/useCsvJobPolling"
import type { CsvRecordType } from "@/lib/csvio/types"

const RECORD_LABEL: Record<CsvRecordType, string> = {
  leads: "Leads",
  accounts: "Accounts",
  deals: "Deals",
}

interface Props {
  open: boolean
  onOpenChange: (v: boolean) => void
  recordType: CsvRecordType
}

export function CsvExportModal({ open, onOpenChange, recordType }: Props) {
  const [includeCustomFields, setIncludeCustomFields] = useState(true)
  const [includeTags, setIncludeTags] = useState(true)
  const [jobId, setJobId] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)

  const { job, loading: polling, reset: resetPoll } = useCsvJobPolling(jobId)

  const reset = () => {
    setJobId(null)
    setSubmitting(false)
    setIncludeCustomFields(true)
    setIncludeTags(true)
    resetPoll()
  }

  const handleClose = (v: boolean) => {
    if (!v) reset()
    onOpenChange(v)
  }

  const handleExport = async () => {
    setSubmitting(true)
    try {
      const res = await exportRecords(recordType, {
        include_custom_fields: includeCustomFields,
        include_tags: includeTags,
      })
      setJobId(res.job_id)
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Export failed")
      setSubmitting(false)
    }
  }

  // Auto-open download when ready
  useEffect(() => {
    if (job?.status === "completed" && job.download_url) {
      const url = resolveJobDownloadUrl(job.download_url)
      if (url) {
        const a = document.createElement("a")
        a.href = url
        a.download = `${recordType}-export.csv`
        a.click()
      }
    }
  }, [job?.status, job?.download_url, recordType])

  const recordLabel = RECORD_LABEL[recordType]
  const isRunning = !!jobId

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="max-w-sm dark:bg-[#1a1a19] dark:border-white/5">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-base font-semibold">
            <Download className="w-4 h-4" />
            Export {recordLabel}
          </DialogTitle>
        </DialogHeader>

        <div className="flex flex-col gap-4 pt-1">
          {!isRunning && (
            <>
              <p className="text-xs text-muted-foreground">
                Exports all {recordLabel.toLowerCase()} in this workspace as a CSV file.
              </p>

              <div className="flex flex-col gap-2">
                <label className="flex items-center gap-3 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={includeCustomFields}
                    onChange={(e) => setIncludeCustomFields(e.target.checked)}
                    className="w-4 h-4 accent-primary"
                  />
                  <span className="text-xs text-foreground dark:text-white">
                    Include custom field columns
                  </span>
                </label>
                <label className="flex items-center gap-3 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={includeTags}
                    onChange={(e) => setIncludeTags(e.target.checked)}
                    className="w-4 h-4 accent-primary"
                  />
                  <span className="text-xs text-foreground dark:text-white">
                    Include tags column
                  </span>
                </label>
              </div>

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
                  onClick={handleExport}
                  disabled={submitting}
                  className="flex-1 h-9 gap-2"
                >
                  {submitting && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                  {submitting ? "Starting…" : "Export"}
                </Button>
              </div>
            </>
          )}

          {isRunning && (
            <>
              {(job?.status === "pending" || job?.status === "running" || (!job && polling)) && (
                <div className="flex flex-col items-center justify-center gap-3 py-8">
                  <Loader2 className="w-8 h-8 animate-spin text-primary" />
                  <div className="text-center">
                    <p className="text-sm font-semibold text-foreground dark:text-white">
                      {job?.status === "running" ? "Exporting…" : "Preparing export…"}
                    </p>
                    {job && job.total > 0 && (
                      <p className="text-xs text-muted-foreground mt-1">
                        {job.processed} / {job.total} rows
                      </p>
                    )}
                  </div>
                </div>
              )}

              {job?.status === "completed" && (
                <div className="flex flex-col gap-3">
                  <div className="flex items-center gap-2 px-4 py-3 rounded-lg bg-emerald-500/10 border border-emerald-500/20">
                    <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                    <p className="text-xs font-medium text-emerald-600 dark:text-emerald-400">
                      Export ready — {job.total} row{job.total !== 1 ? "s" : ""}
                    </p>
                  </div>
                  <div className="flex gap-2">
                    {job.download_url && (
                      <a
                        href={resolveJobDownloadUrl(job.download_url) ?? "#"}
                        download={`${recordType}-export.csv`}
                        className="flex-1"
                      >
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          className="w-full h-9 gap-1.5 dark:border-white/10"
                        >
                          <Download className="w-3.5 h-3.5" />
                          Download again
                        </Button>
                      </a>
                    )}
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
                      Export failed: {job.error_message ?? "Unknown error"}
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
            </>
          )}
        </div>
      </DialogContent>
    </Dialog>
  )
}
