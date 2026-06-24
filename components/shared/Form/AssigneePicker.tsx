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
import { Label } from "@/components/ui/label"
import { listMembers } from "@/lib/workspace/api"
import { getActiveWorkspaceId } from "@/lib/auth/userProfile"
import type { MemberItem } from "@/lib/workspace/types"
import { toast } from "sonner"

export interface AssigneePickerProps {
  /** The currently selected user_id (UUID) or null. */
  value: string | null
  onChange: (userId: string | null) => void
  label?: string
  placeholder?: string
  /** Extra class applied to the outer wrapper div. */
  className?: string
}

/**
 * Searchable picker that lists workspace members.
 * Value is a user_id (UUID) or null.
 * Mirrors the AccountPicker UX: Popover + Command pattern, clearable.
 */
export function AssigneePicker({
  value,
  onChange,
  label = "Assign To",
  placeholder = "Select assignee…",
  className,
}: AssigneePickerProps) {
  const [open, setOpen] = useState(false)
  const [members, setMembers] = useState<MemberItem[]>([])
  const [loading, setLoading] = useState(false)
  const [search, setSearch] = useState("")

  // Load members when the popover opens
  useEffect(() => {
    if (!open) return
    const workspaceId = getActiveWorkspaceId()
    if (!workspaceId) return
    setLoading(true) // eslint-disable-line react-hooks/set-state-in-effect
    listMembers(workspaceId)
      .then((res) => setMembers(res.members))
      .catch(() => {
        toast.error("Could not load workspace members.")
        setMembers([])
      })
      .finally(() => setLoading(false))
  }, [open])

  const filtered = search
    ? members.filter(
        (m) =>
          m.full_name.toLowerCase().includes(search.toLowerCase()) ||
          m.email.toLowerCase().includes(search.toLowerCase())
      )
    : members

  const selectedMember = members.find((m) => m.user_id === value) ?? null

  // When value is provided but members haven't loaded yet, show a loading placeholder
  const displayLabel = selectedMember
    ? selectedMember.full_name || selectedMember.email
    : value && !open
    ? "Loading…"
    : null

  const handleSelect = (member: MemberItem) => {
    onChange(member.user_id)
    setOpen(false)
  }

  const handleClear = (e: React.MouseEvent) => {
    e.stopPropagation()
    onChange(null)
  }

  return (
    <div className={cn("space-y-2", className)}>
      {label && (
        <Label className="text-sm font-semibold text-foreground dark:text-white">
          {label}
        </Label>
      )}
      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger asChild>
          <Button
            type="button"
            variant="outline"
            role="combobox"
            aria-expanded={open}
            className="w-full justify-between h-10 bg-white dark:bg-[#171716] border-border/50 dark:border-white/10 text-sm font-normal"
          >
            <span className={cn(!displayLabel && "text-muted-foreground/60")}>
              {displayLabel ?? placeholder}
            </span>
            <div className="flex items-center gap-1">
              {value && (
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
              placeholder="Search by name or email…"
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
                  <CommandEmpty>No members found.</CommandEmpty>
                  <CommandGroup>
                    {filtered.map((member) => (
                      <CommandItem
                        key={member.user_id}
                        value={member.user_id}
                        onSelect={() => handleSelect(member)}
                      >
                        <Check
                          className={cn(
                            "mr-2 h-4 w-4",
                            value === member.user_id ? "opacity-100" : "opacity-0"
                          )}
                        />
                        <div className="flex flex-col">
                          <span className="text-sm font-medium">
                            {member.full_name || member.email}
                          </span>
                          {member.full_name && (
                            <span className="text-xs text-muted-foreground">{member.email}</span>
                          )}
                        </div>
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
  )
}
