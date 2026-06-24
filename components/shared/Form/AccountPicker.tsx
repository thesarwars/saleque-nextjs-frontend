"use client"

import React, { useEffect, useState } from "react"
import { Check, ChevronsUpDown, X } from "lucide-react"
import { useFormContext, useWatch, Controller } from "react-hook-form"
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
import useDebounce from "@/hooks/useDebounce"
import { listAccounts } from "@/lib/account/api"
import type { Account } from "@/lib/account/types"

interface AccountPickerProps {
  name: string
  label?: string
}

export function AccountPicker({ name, label = "Account" }: AccountPickerProps) {
  const { control, setValue } = useFormContext()
  const value: string | null = useWatch({ control, name }) ?? null

  const [open, setOpen] = useState(false)
  const [search, setSearch] = useState("")
  const debouncedSearch = useDebounce(search, 400)
  const [accounts, setAccounts] = useState<Account[]>([])
  const [selectedAccount, setSelectedAccount] = useState<Account | null>(null)

  useEffect(() => {
    if (!open) return
    listAccounts({ q: debouncedSearch || undefined, limit: 20 })
      .then((r) => setAccounts(r.items))
      .catch(() => setAccounts([]))
  }, [debouncedSearch, open])

  // resolve display name when value is set externally
  useEffect(() => {
    if (!value) {
      setSelectedAccount(null)
      return
    }
    if (selectedAccount?.id === value) return
    listAccounts({ limit: 1 })
      .then((r) => {
        const match = r.items.find((a) => a.id === value) ?? null
        setSelectedAccount(match)
      })
      .catch(() => {})
  }, [value]) // eslint-disable-line react-hooks/exhaustive-deps

  const handleSelect = (account: Account) => {
    setValue(name, account.id)
    setSelectedAccount(account)
    setOpen(false)
  }

  const handleClear = (e: React.MouseEvent) => {
    e.stopPropagation()
    setValue(name, null)
    setSelectedAccount(null)
  }

  return (
    <div className="space-y-2">
      {label && (
        <Label className="text-sm font-semibold text-foreground dark:text-white">
          {label}
        </Label>
      )}
      <Controller
        control={control}
        name={name}
        render={() => (
          <Popover open={open} onOpenChange={setOpen}>
            <PopoverTrigger asChild>
              <Button
                variant="outline"
                role="combobox"
                aria-expanded={open}
                className="w-full justify-between h-10 bg-white dark:bg-[#171716] border-border/50 dark:border-white/10 text-sm font-normal"
              >
                <span className={cn(!selectedAccount && "text-muted-foreground/60")}>
                  {selectedAccount ? selectedAccount.name : "Select account…"}
                </span>
                <div className="flex items-center gap-1">
                  {selectedAccount && (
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
              <Command>
                <CommandInput
                  placeholder="Search accounts…"
                  value={search}
                  onValueChange={setSearch}
                />
                <CommandList>
                  <CommandEmpty>No accounts found.</CommandEmpty>
                  <CommandGroup>
                    {accounts.map((account) => (
                      <CommandItem
                        key={account.id}
                        value={account.id}
                        onSelect={() => handleSelect(account)}
                      >
                        <Check
                          className={cn(
                            "mr-2 h-4 w-4",
                            value === account.id ? "opacity-100" : "opacity-0"
                          )}
                        />
                        {account.name}
                      </CommandItem>
                    ))}
                  </CommandGroup>
                </CommandList>
              </Command>
            </PopoverContent>
          </Popover>
        )}
      />
    </div>
  )
}
