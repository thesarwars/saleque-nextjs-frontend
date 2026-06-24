"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { toast } from "sonner";
import { Check, ChevronsUpDown } from "lucide-react";
import CaretDown from "@/public/assets/saleque-icons/Dropdown";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import useDebounce from "@/hooks/useDebounce";
import { listAccounts } from "@/lib/account/api";
import type { Account } from "@/lib/account/types";
import { updateLead } from "@/lib/lead/api";
import type { Lead } from "@/lib/lead/types";
import { InitialsAvatar } from "@/components/shared/InitialsAvatar";

interface LeadAccountCardProps {
  leadId: string;
  account: Account | null;
  onAccountChanged: (updated: Lead) => void;
}

const LeadAccountCard = ({ leadId, account, onAccountChanged }: LeadAccountCardProps) => {
  const [isOpen, setIsOpen] = useState(true);
  const [pickerOpen, setPickerOpen] = useState(false);
  const [search, setSearch] = useState("");
  const debouncedSearch = useDebounce(search, 400);
  const [options, setOptions] = useState<Account[]>([]);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!pickerOpen) return;
    listAccounts({ q: debouncedSearch || undefined, limit: 20 })
      .then((r) => setOptions(r.items))
      .catch(() => setOptions([]));
  }, [debouncedSearch, pickerOpen]);

  const linkAccount = async (accountId: string | null) => {
    setSaving(true);
    try {
      const updated = await updateLead(leadId, { account_id: accountId });
      setPickerOpen(false);
      onAccountChanged(updated);
      toast.success(accountId ? "Account linked" : "Account unlinked");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to update account");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="flex flex-col w-full">
      <div
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center gap-2 group cursor-pointer w-fit mb-6 select-none"
      >
        <h3 className="text-base font-bold text-foreground dark:text-white tracking-tight group-hover:text-blue-500 transition-colors">
          Account
        </h3>
        <CaretDown
          width={18} height={18} color="currentColor"
          className={`opacity-40 group-hover:opacity-100 transition-all duration-300 ${isOpen ? "rotate-0" : "-rotate-90"}`}
        />
      </div>

      <div className={`grid transition-all duration-300 ease-in-out ${isOpen ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"}`}>
        <div className="overflow-hidden">
          <div className="bg-white dark:bg-[#111111] border border-border/50 dark:border-white/5 rounded-2xl p-6 shadow-sm flex flex-col gap-4">
            {account ? (
              <Link
                href={`/account/${account.id}`}
                className="flex items-center gap-3 group/link"
              >
                <InitialsAvatar name={account.name} className="w-10 h-10 text-sm" />
                <div className="min-w-0">
                  <p className="text-sm font-bold text-foreground dark:text-white group-hover/link:text-blue-500 transition-colors line-clamp-1">
                    {account.name}
                  </p>
                  <p className="text-xs text-muted-foreground line-clamp-1">
                    {[account.industry, account.region].filter(Boolean).join(" · ") || "—"}
                  </p>
                </div>
              </Link>
            ) : (
              <p className="text-sm text-muted-foreground italic">No account linked</p>
            )}

            <div className="flex gap-2">
              <Popover open={pickerOpen} onOpenChange={setPickerOpen}>
                <PopoverTrigger asChild>
                  <Button
                    variant="outline"
                    role="combobox"
                    size="sm"
                    disabled={saving}
                    className="flex-1 justify-between h-9 text-xs font-medium dark:border-white/10"
                  >
                    {account ? "Change account" : "Link account"}
                    <ChevronsUpDown className="w-3.5 h-3.5 opacity-50" />
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-[--radix-popover-trigger-width] p-0" align="start">
                  <Command shouldFilter={false}>
                    <CommandInput
                      placeholder="Search accounts…"
                      value={search}
                      onValueChange={setSearch}
                    />
                    <CommandList>
                      <CommandEmpty>No accounts found.</CommandEmpty>
                      <CommandGroup>
                        {options.map((opt) => (
                          <CommandItem
                            key={opt.id}
                            value={opt.id}
                            onSelect={() => linkAccount(opt.id)}
                          >
                            <Check
                              className={cn(
                                "mr-2 h-4 w-4",
                                account?.id === opt.id ? "opacity-100" : "opacity-0"
                              )}
                            />
                            {opt.name}
                          </CommandItem>
                        ))}
                      </CommandGroup>
                    </CommandList>
                  </Command>
                </PopoverContent>
              </Popover>
              {account && (
                <Button
                  variant="outline"
                  size="sm"
                  disabled={saving}
                  onClick={() => linkAccount(null)}
                  className="h-9 text-xs font-medium text-red-500 hover:text-red-600 dark:border-white/10"
                >
                  Unlink
                </Button>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LeadAccountCard;
