"use client";

import React, { useState } from "react";
import { FormProvider, useForm, FieldValues } from "react-hook-form";
import { toast } from "sonner";
import ReuseableModal from "@/components/shared/CommonPageComponent/ReuseableModal";
import { AddAccountForm } from "@/components/modules/dashboard/AccountsComponent/AddAccountModal/AddAccountForm";
import { Button } from "@/components/ui/button";
import { updateAccount } from "@/lib/account/api";
import type { Account } from "@/lib/account/types";
import type { TCustomField } from "@/components/modules/dashboard/AccountsComponent/AddAccountModal/AddAccountDemoData";
import User from "@/public/assets/saleque-icons/User";

interface EditAccountModalProps {
  account: Account | null;
  onClose: () => void;
  onSuccess: () => void;
}

export function EditAccountModal({ account, onClose, onSuccess }: EditAccountModalProps) {
  const [submitting, setSubmitting] = useState(false);
  const [dynamicFields, setDynamicFields] = useState<TCustomField[]>([]);

  const methods = useForm({
    values: account
      ? {
          name: account.name,
          industry: account.industry ?? "",
          website: account.website ?? "",
          phone: account.phone ?? "",
          email: account.email ?? "",
          employees: account.sizeEmployees != null ? String(account.sizeEmployees) : "",
          address: account.address ?? "",
          revenue: account.revenueCents != null ? String(account.revenueCents / 100) : "",
          region: account.region ?? "",
          status: account.status ?? "",
          marketSegments: [],
          tags: [],
          notes: "",
        }
      : undefined,
  });

  const onSubmit = async (data: FieldValues) => {
    if (!account) return;
    setSubmitting(true);
    try {
      await updateAccount(account.id, {
        name: data.name,
        industry: data.industry || undefined,
        website: data.website || undefined,
        phone: data.phone || undefined,
        email: data.email || undefined,
        size_employees: data.employees ? parseInt(data.employees, 10) : undefined,
        address: data.address || undefined,
        revenue_cents: data.revenue
          ? Math.round(parseFloat(String(data.revenue).replace(/[^0-9.]/g, "")) * 100)
          : undefined,
        region: data.region || undefined,
        status: data.status || undefined,
      });
      toast.success("Account updated");
      onClose();
      onSuccess();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to update account");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <ReuseableModal
      isOpen={!!account}
      onOpenChange={(open) => { if (!open) onClose(); }}
      title="Edit Account"
      maxWidth="1200px"
      className="w-[90vw]"
      showHeader={false}
    >
      <FormProvider {...methods}>
        <form onSubmit={methods.handleSubmit(onSubmit)}>
          <div className="flex flex-col h-full max-h-[90vh]">
            {/* Header */}
            <div className="flex items-center gap-4 p-7 border-b border-border/50 dark:border-white/5 bg-white dark:bg-[#171716]">
              <div className="p-2.5 bg-[#f9fafb] dark:bg-[#10100f] rounded-lg border border-border/50 dark:border-white/5">
                <User className="w-6 h-6 text-foreground dark:text-white" />
              </div>
              <div>
                <h2 className="text-2xl font-bold text-foreground dark:text-white leading-tight">
                  Edit Account
                </h2>
                <p className="text-sm text-muted-foreground mt-1">
                  Update this account&apos;s profile.
                </p>
              </div>
            </div>

            {/* Form */}
            <div className="flex-1 overflow-y-auto p-7 pt-5">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-x-12 gap-y-6 relative">
                <div className="hidden md:block absolute left-1/2 top-4 bottom-4 w-px bg-border/50 dark:border-white/5 -translate-x-1/2" />
                <AddAccountForm dynamicFields={dynamicFields} setDynamicFields={setDynamicFields} />
              </div>
            </div>

            {/* Footer */}
            <div className="p-7 border-t border-border/50 dark:border-white/5 flex justify-end gap-3 bg-white dark:bg-[#171716]">
              <Button
                variant="outline"
                type="button"
                onClick={onClose}
                className="px-10 h-11 bg-transparent border-neutral-200 dark:border-white/10 hover:bg-muted dark:hover:bg-white/5 text-foreground dark:text-white rounded-lg"
              >
                Cancel
              </Button>
              <Button
                type="submit"
                disabled={submitting}
                className="px-10 h-11 bg-neutral-900 dark:bg-white/10 hover:bg-neutral-800 dark:hover:bg-white/15 text-white font-semibold rounded-lg"
              >
                {submitting ? "Saving…" : "Save Changes"}
              </Button>
            </div>
          </div>
        </form>
      </FormProvider>
    </ReuseableModal>
  );
}
