"use client";

import React, { useEffect, useState } from "react";
import { FormProvider, useForm, FieldValues } from "react-hook-form";
import { toast } from "sonner";
import ReuseableModal from "@/components/shared/CommonPageComponent/ReuseableModal";
import { AddLeadForm } from "@/components/modules/dashboard/LeadsComponent/AddLeadModal/AddLeadForm";
import { toTCustomField } from "@/components/modules/dashboard/LeadsComponent/AddLeadModal/AddLeadCustomFields";
import { Button } from "@/components/ui/button";
import { updateLead } from "@/lib/lead/api";
import { getCustomFieldValues, setCustomFieldValue } from "@/lib/custom-field/api";
import type { Lead } from "@/lib/lead/types";
import type { TCustomField } from "@/components/modules/dashboard/LeadsComponent/AddLeadModal/AddLeadDemoData";
import LeadChart from "@/public/assets/saleque-icons/LeadChart";

interface EditLeadModalProps {
  lead: Lead | null;
  onClose: () => void;
  onSuccess: () => void;
}

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export function EditLeadModal({ lead, onClose, onSuccess }: EditLeadModalProps) {
  const [submitting, setSubmitting] = useState(false);
  const [dynamicFields, setDynamicFields] = useState<TCustomField[]>([]);

  // FieldValues: the form carries dynamic custom_<uuid> keys on top of the static fields
  const methods = useForm<FieldValues>({
    values: lead
      ? {
          firstName: lead.firstName,
          middleName: lead.middleName,
          lastName: lead.lastName,
          email: lead.email ?? "",
          phone: lead.phone ?? "",
          linkedinUrl: lead.linkedInUrl !== "#" ? (lead.linkedInUrl ?? "") : "",
          company: lead.company ?? "",
          position: lead.title ?? "",
          dealPotential: lead.dealPotential > 0 ? String(lead.dealPotential) : "",
          status: lead.status ?? "",
          source: lead.source ?? "",
          accountId: lead.accountId ?? null,
          tags: [],
          notes: lead.notesText ?? "",
        }
      : undefined,
  });

  // Load the lead's saved custom field values into the form
  useEffect(() => {
    if (!lead) return;
    let cancelled = false;
    getCustomFieldValues("lead", lead.id)
      .then((values) => {
        if (cancelled) return;
        setDynamicFields(values.map((v) => toTCustomField(v.field)));
        for (const v of values) {
          methods.setValue(`custom_${v.field.id}`, v.value);
        }
      })
      .catch(() => {});
    return () => { cancelled = true; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lead?.id]);

  const onSubmit = async (data: FieldValues) => {
    if (!lead) return;
    setSubmitting(true);
    try {
      await updateLead(lead.id, {
        first_name: data.firstName,
        middle_name: data.middleName || undefined,
        last_name: data.lastName,
        company_name: data.company || undefined,
        title: data.position || undefined,
        email: data.email || undefined,
        phone: data.phone || undefined,
        status: data.status || undefined,
        source: data.source || undefined,
        deal_potential_cents: data.dealPotential
          ? Math.round(parseFloat(data.dealPotential) * 100)
          : undefined,
        linkedin_url: data.linkedinUrl || undefined,
        notes: data.notes || undefined,
        account_id: data.accountId ?? null,
      });
      await Promise.allSettled(
        dynamicFields
          .filter((field) => {
            const val = data[`custom_${field.id}`];
            return UUID_RE.test(field.id) && val !== undefined && val !== "" && val !== null;
          })
          .map((field) =>
            setCustomFieldValue("lead", lead.id, field.id, data[`custom_${field.id}`])
          )
      );
      toast.success("Lead updated");
      setDynamicFields([]);
      onClose();
      onSuccess();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to update lead");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <ReuseableModal
      isOpen={!!lead}
      onOpenChange={(open) => { if (!open) { setDynamicFields([]); onClose(); } }}
      title="Edit Lead"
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
                <LeadChart className="w-6 h-6 text-foreground dark:text-white" />
              </div>
              <div>
                <h2 className="text-2xl font-bold text-foreground dark:text-white leading-tight">
                  Edit Lead
                </h2>
                <p className="text-sm text-muted-foreground mt-1">
                  Update lead information in your pipeline.
                </p>
              </div>
            </div>

            {/* Form */}
            <div className="flex-1 overflow-y-auto p-7 pt-5">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-x-12 relative">
                <div className="hidden md:block absolute left-1/2 top-4 bottom-4 w-px bg-border/50 dark:border-white/5 -translate-x-1/2" />
                <AddLeadForm dynamicFields={dynamicFields} setDynamicFields={setDynamicFields} />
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
