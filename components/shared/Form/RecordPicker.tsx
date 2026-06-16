"use client"

import React, { useEffect, useState } from "react"
import { Check, ChevronsUpDown, Loader2, X } from "lucide-react"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Label } from "@/components/ui/label"
import { listLeads } from "@/lib/lead/api"
import { listAccounts } from "@/lib/account/api"
import { listDeals } from "@/lib/deal/api"
import useDebounce from "@/hooks/useDebounce"
import { toast } from "sonner"

export type RecordKind = "lead" | "account" | "deal"

export interface RecordPickerValue {
  parentKind: RecordKind | null
  parentId: string | null
}

interface RecordOption {
  id: string
  label: string
}

export interface RecordPickerProps {
  value: RecordPickerValue
  onChange: (value: RecordPickerValue) => void
  label?: string
  /** Extra class applied to the outer wrapper div. */
  className?: string
}

const KIND_LABELS: Record<RecordKind, string> = {
  lead: "Lead",
  account: "Account",
  deal: "Deal",
}

async function fetchRecords(kind: RecordKind, q?: string): Promise<RecordOption[]> {
  const params = { q: q || undefined, limit: 20 }
  switch (kind) {
    case "lead": {
      const res = await listLeads(params)
      return res.items.map((l) => ({ id: l.id, label: l.name }))
    }
    case "account": {
      const res = await listAccounts(params)
      return res.items.map((a) => ({ id: a.id, label: a.name }))
    }
    case "deal": {
      const res = await listDeals({ q: q || undefined, limit: 20 })
      return res.items.map((d) => ({ id: d.id, label: d.name }))
    }
  }
}

/**
 * Two-step picker: choose a kind (Lead / Account / Deal) then search for a
 * specific record in that kind. Value shape: { parentKind, parentId }.
 * Clearable. Mirrors AccountPicker's Popover + Command UX pattern.
 */
export function RecordPicker({
  value,
  onChange,
  label = "Related To",
  className,
}: RecordPickerProps) {
  const [open, setOpen] = useState(false)
  const [kind, setKind] = useState<RecordKind | null>(value.parentKind)
  const [search, setSearch] = useState("")
  const debouncedSearch = useDebounce(search, 400)
  const [records, setRecords] = useState<RecordOption[]>([])
  const [loading, setLoading] = useState(false)
  // Track the label of the currently selected record for display
  const [selectedLabel, setSelectedLabel] = useState<string | null>(null)

  // Sync local kind from external value changes
  useEffect(() => {
    setKind(value.parentKind) // eslint-disable-line react-hooks/set-state-in-effect
  }, [value.parentKind])

  // Load records when kind or search changes (and popover is open)
  useEffect(() => {
    if (!open || !kind) return
    setLoading(true) // eslint-disable-line react-hooks/set-state-in-effect
    fetchRecords(kind, debouncedSearch || undefined)
      .then(setRecords)
      .catch(() => {
        toast.error("Could not load records.")
        setRecords([])
      })
      .finally(() => setLoading(false))
  }, [open, kind, debouncedSearch])

  // Resolve the display label when value is provided externally (e.g. on edit)
  useEffect(() => {
    if (!value.parentId || !value.parentKind) {
      setSelectedLabel(null) // eslint-disable-line react-hooks/set-state-in-effect
      return
    }
    // Fetch once to resolve the name
    fetchRecords(value.parentKind)
      .then((items) => {
        const found = items.find((r) => r.id === value.parentId)
        if (found) setSelectedLabel(found.label)
      })
      .catch(() => {})
  }, [value.parentId, value.parentKind])

  const handleKindChange = (newKind: string) => {
    const k = newKind as RecordKind
    setKind(k)
    setRecords([])
    setSearch("")
    // Clear existing selection when kind changes
    onChange({ parentKind: k, parentId: null })
    setSelectedLabel(null)
  }

  const handleSelect = (record: RecordOption) => {
    onChange({ parentKind: kind, parentId: record.id })
    setSelectedLabel(record.label)
    setOpen(false)
  }

  const handleClear = (e: React.MouseEvent) => {
    e.stopPropagation()
    setKind(null)
    setRecords([])
    setSearch("")
    setSelectedLabel(null)
    onChange({ parentKind: null, parentId: null })
  }

  const displayLabel = selectedLabel
    ? `${KIND_LABELS[value.parentKind!]}: ${selectedLabel}`
    : null

  const kindForRecordList = kind

  return (
    <div className={cn("space-y-2", className)}>
      {label && (
        <Label className="text-sm font-semibold text-foreground dark:text-white">
          {label}
        </Label>
      )}
      <div className="flex gap-2">
        {/* Kind selector */}
        <Select
          value={kind ?? ""}
          onValueChange={handleKindChange}
        >
          <SelectTrigger className="w-[120px] h-10 shrink-0 bg-white dark:bg-[#171716] border-border/50 dark:border-white/10 text-sm">
            <SelectValue placeholder="Kind" />
          </SelectTrigger>
          <SelectContent>
            {(Object.keys(KIND_LABELS) as RecordKind[]).map((k) => (
              <SelectItem key={k} value={k}>
                {KIND_LABELS[k]}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        {/* Record search popover */}
        <Popover open={open} onOpenChange={setOpen}>
          <PopoverTrigger asChild>
            <Button
              type="button"
              variant="outline"
              role="combobox"
              aria-expanded={open}
              disabled={!kind}
              className="flex-1 justify-between h-10 bg-white dark:bg-[#171716] border-border/50 dark:border-white/10 text-sm font-normal"
            >
              <span className={cn(!displayLabel && "text-muted-foreground/60")}>
                {displayLabel ?? (kind ? `Search ${KIND_LABELS[kind]}…` : "Select kind first")}
              </span>
              <div className="flex items-center gap-1">
                {(value.parentId || value.parentKind) && (
                  <X
                    className="w-4 h-4 opacity-60 hover:opacity-100"
                    onClick={handleClear}
                  />
                )}
                <ChevronsUpDown className="w-4 h-4 opacity-50" />
              </div>
            </Button>
          </PopoverTrigger>
          <PopoverContent className="w-[--radix-popover-trigger-width] p-0" align="start">
            <Command shouldFilter={false}>
              <CommandInput
                placeholder={`Search ${kindForRecordList ? KIND_LABELS[kindForRecordList] : ""}…`}
                value={search}
                onValueChange={setSearch}
              />
              <CommandList>
                {loading ? (
                  <div className="flex items-center justify-center py-6">
                    <Loader2 className="w-4 h-4 animate-spin text-muted-foreground" />
                  </div>
                ) : (
                  <>
                    <CommandEmpty>No records found.</CommandEmpty>
                    <CommandGroup>
                      {records.map((record) => (
                        <CommandItem
                          key={record.id}
                          value={record.id}
                          onSelect={() => handleSelect(record)}
                        >
                          <Check
                            className={cn(
                              "mr-2 h-4 w-4",
                              value.parentId === record.id ? "opacity-100" : "opacity-0"
                            )}
                          />
                          {record.label}
                        </CommandItem>
                      ))}
                    </CommandGroup>
                  </>
                )}
              </CommandList>
            </Command>
          </PopoverContent>
        </Popover>
      </div>
    </div>
  )
}
