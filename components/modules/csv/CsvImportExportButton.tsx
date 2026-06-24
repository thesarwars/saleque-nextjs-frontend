"use client"

import { useState } from "react"
import { Download, Upload } from "lucide-react"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import DropdownSVGComponent from "@/public/assets/saleque-icons/Dropdown"
import { CsvImportWizard } from "@/components/modules/csv/CsvImportWizard"
import { CsvExportModal } from "@/components/modules/csv/CsvExportModal"
import type { CsvRecordType } from "@/lib/csvio/types"

interface Props {
  recordType: CsvRecordType
  onImportSuccess?: () => void
}

export function CsvImportExportButton({ recordType, onImportSuccess }: Props) {
  const [importOpen, setImportOpen] = useState(false)
  const [exportOpen, setExportOpen] = useState(false)

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <button className="flex items-center gap-1.5 px-3 py-2.5 rounded-lg border border-border dark:border-white/10 bg-white dark:bg-[#1c1c1b] text-foreground dark:text-white hover:bg-muted dark:hover:bg-white/5 transition-colors shadow-sm shadow-black/5 dark:shadow-black/20 text-xs font-semibold outline-none cursor-pointer">
            CSV
            <DropdownSVGComponent width={14} height={14} color="currentColor" className="opacity-60" />
          </button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-44 dark:bg-[#1a1a19] dark:border-white/5">
          <DropdownMenuItem
            onClick={() => setImportOpen(true)}
            className="gap-2 text-sm cursor-pointer"
          >
            <Upload className="w-4 h-4" />
            Import from CSV
          </DropdownMenuItem>
          <DropdownMenuItem
            onClick={() => setExportOpen(true)}
            className="gap-2 text-sm cursor-pointer"
          >
            <Download className="w-4 h-4" />
            Export to CSV
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>

      <CsvImportWizard
        open={importOpen}
        onOpenChange={setImportOpen}
        recordType={recordType}
        onSuccess={onImportSuccess}
      />
      <CsvExportModal
        open={exportOpen}
        onOpenChange={setExportOpen}
        recordType={recordType}
      />
    </>
  )
}
