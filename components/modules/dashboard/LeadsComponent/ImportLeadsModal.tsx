"use client"

import React, { useRef, useState } from "react"
import { CheckCircle2, Download, Loader2, Upload, XCircle } from "lucide-react"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { importLeads, type ImportResult } from "@/lib/lead/api"

const TEMPLATE_HEADERS = "full_name,email,phone,company_name,title,status,source,deal_potential,linkedin_url,notes"
const TEMPLATE_EXAMPLE = "Jane Doe,jane@acme.com,+1234567890,Acme Corp,VP Sales,Hot,Referral,50000,https://linkedin.com/in/janedoe,Key decision maker"

function downloadTemplate() {
    const csv = [TEMPLATE_HEADERS, TEMPLATE_EXAMPLE].join("\n")
    const blob = new Blob([csv], { type: "text/csv" })
    const url = URL.createObjectURL(blob)
    const a = document.createElement("a")
    a.href = url
    a.download = "leads_import_template.csv"
    a.click()
    URL.revokeObjectURL(url)
}

interface Props {
    open: boolean
    onOpenChange: (open: boolean) => void
    onSuccess?: () => void
}

export const ImportLeadsModal = ({ open, onOpenChange, onSuccess }: Props) => {
    const [file, setFile] = useState<File | null>(null)
    const [dragging, setDragging] = useState(false)
    const [uploading, setUploading] = useState(false)
    const [result, setResult] = useState<ImportResult | null>(null)
    const inputRef = useRef<HTMLInputElement>(null)

    const reset = () => {
        setFile(null)
        setResult(null)
        setUploading(false)
    }

    const handleClose = (v: boolean) => {
        if (!v) reset()
        onOpenChange(v)
    }

    const handleFile = (f: File) => {
        if (!f.name.endsWith(".csv")) {
            toast.error("Only .csv files are supported")
            return
        }
        setFile(f)
        setResult(null)
    }

    const handleDrop = (e: React.DragEvent) => {
        e.preventDefault()
        setDragging(false)
        const f = e.dataTransfer.files[0]
        if (f) handleFile(f)
    }

    const handleUpload = async () => {
        if (!file) return
        setUploading(true)
        try {
            const res = await importLeads(file)
            setResult(res)
            if (res.imported > 0) {
                toast.success(`${res.imported} lead${res.imported > 1 ? "s" : ""} imported`)
                onSuccess?.()
            }
        } catch (err) {
            toast.error(err instanceof Error ? err.message : "Import failed")
        } finally {
            setUploading(false)
        }
    }

    const failedRows = result?.results.filter(r => !r.ok) ?? []

    return (
        <Dialog open={open} onOpenChange={handleClose}>
            <DialogContent className="max-w-lg dark:bg-[#1a1a19] dark:border-white/5">
                <DialogHeader>
                    <DialogTitle className="flex items-center gap-2 text-base font-semibold">
                        <Upload className="w-4 h-4" />
                        Import Leads
                    </DialogTitle>
                </DialogHeader>

                <div className="flex flex-col gap-5 pt-1">
                    {/* Template download */}
                    <div className="flex items-center justify-between px-4 py-3 rounded-lg bg-muted/60 dark:bg-white/5 border border-border/40 dark:border-white/8">
                        <div>
                            <p className="text-xs font-semibold text-foreground dark:text-white">CSV Template</p>
                            <p className="text-xs text-muted-foreground mt-0.5">Required column: <code className="font-mono">full_name</code></p>
                        </div>
                        <Button type="button" variant="outline" size="sm" onClick={downloadTemplate}
                            className="gap-1.5 h-8 text-xs dark:border-white/10">
                            <Download className="w-3.5 h-3.5" />
                            Template
                        </Button>
                    </div>

                    {/* Drop zone */}
                    {!result && (
                        <div
                            onDragOver={e => { e.preventDefault(); setDragging(true) }}
                            onDragLeave={() => setDragging(false)}
                            onDrop={handleDrop}
                            onClick={() => inputRef.current?.click()}
                            className={`relative flex flex-col items-center justify-center gap-3 rounded-xl border-2 border-dashed cursor-pointer transition-colors py-10 ${
                                dragging
                                    ? "border-primary bg-primary/5"
                                    : "border-border/50 dark:border-white/10 hover:border-primary/50 hover:bg-muted/40 dark:hover:bg-white/5"
                            }`}
                        >
                            <input
                                ref={inputRef}
                                type="file"
                                accept=".csv"
                                className="hidden"
                                onChange={e => { const f = e.target.files?.[0]; if (f) handleFile(f) }}
                            />
                            <Upload className="w-8 h-8 text-muted-foreground" />
                            {file ? (
                                <div className="text-center">
                                    <p className="text-sm font-semibold text-foreground dark:text-white">{file.name}</p>
                                    <p className="text-xs text-muted-foreground mt-0.5">{(file.size / 1024).toFixed(1)} KB · Click to change</p>
                                </div>
                            ) : (
                                <div className="text-center">
                                    <p className="text-sm font-medium text-foreground dark:text-white">Drop CSV here or click to browse</p>
                                    <p className="text-xs text-muted-foreground mt-0.5">Max 500 rows per file</p>
                                </div>
                            )}
                        </div>
                    )}

                    {/* Result summary */}
                    {result && (
                        <div className="flex flex-col gap-3">
                            <div className="grid grid-cols-3 gap-3">
                                {[
                                    { label: "Total", value: result.total, color: "text-foreground dark:text-white" },
                                    { label: "Imported", value: result.imported, color: "text-emerald-500" },
                                    { label: "Failed", value: result.failed, color: result.failed > 0 ? "text-red-500" : "text-muted-foreground" },
                                ].map(({ label, value, color }) => (
                                    <div key={label} className="flex flex-col items-center py-3 rounded-lg bg-muted/50 dark:bg-white/5 border border-border/30 dark:border-white/5">
                                        <span className={`text-2xl font-bold ${color}`}>{value}</span>
                                        <span className="text-xs text-muted-foreground mt-0.5">{label}</span>
                                    </div>
                                ))}
                            </div>

                            {failedRows.length > 0 && (
                                <div className="rounded-lg border border-red-500/20 bg-red-500/5 overflow-hidden">
                                    <p className="px-4 py-2 text-xs font-semibold text-red-500 border-b border-red-500/10">Failed rows</p>
                                    <div className="overflow-y-auto max-h-40 divide-y divide-red-500/10">
                                        {failedRows.map(r => (
                                            <div key={r.row} className="flex items-start gap-3 px-4 py-2.5">
                                                <XCircle className="w-3.5 h-3.5 text-red-500 mt-0.5 shrink-0" />
                                                <div className="min-w-0">
                                                    <p className="text-xs font-medium text-foreground dark:text-white truncate">
                                                        Row {r.row}: {r.full_name}
                                                    </p>
                                                    <p className="text-xs text-muted-foreground truncate">{r.error}</p>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            )}

                            {result.failed === 0 && (
                                <div className="flex items-center gap-2 px-4 py-3 rounded-lg bg-emerald-500/10 border border-emerald-500/20">
                                    <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                                    <p className="text-xs font-medium text-emerald-600 dark:text-emerald-400">All rows imported successfully</p>
                                </div>
                            )}
                        </div>
                    )}

                    {/* Actions */}
                    <div className="flex gap-2 pt-1">
                        {result ? (
                            <>
                                <Button type="button" variant="outline" size="sm" onClick={reset} className="flex-1 h-9 dark:border-white/10">
                                    Import Another
                                </Button>
                                <Button type="button" size="sm" onClick={() => handleClose(false)} className="flex-1 h-9">
                                    Done
                                </Button>
                            </>
                        ) : (
                            <>
                                <Button type="button" variant="outline" size="sm" onClick={() => handleClose(false)} className="flex-1 h-9 dark:border-white/10">
                                    Cancel
                                </Button>
                                <Button type="button" size="sm" onClick={handleUpload}
                                    disabled={!file || uploading} className="flex-1 h-9 gap-2">
                                    {uploading && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                                    {uploading ? "Importing…" : "Import"}
                                </Button>
                            </>
                        )}
                    </div>
                </div>
            </DialogContent>
        </Dialog>
    )
}
