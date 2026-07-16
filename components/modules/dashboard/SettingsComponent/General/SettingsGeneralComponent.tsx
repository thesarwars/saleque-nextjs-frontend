"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import type { FieldValues, SubmitHandler } from "react-hook-form";
import ReuseableForm from "@/components/shared/Form/ReuseableForm";
import ReuseableShadcnInput from "@/components/shared/Form/ReuseableShadcnInput";
import ReuseableShadcnSelect from "@/components/shared/Form/ReuseableShadcnSelect";
import { Button } from "@/components/ui/button";
import { getActiveWorkspaceId } from "@/lib/auth/userProfile";
import { listWorkspaces, updateWorkspace, deleteWorkspace, switchWorkspace } from "@/lib/workspace/api";
import type { WorkspaceItem } from "@/lib/workspace/types";
// Phase 2: Email Forwarding is hidden for now — to be re-enabled in phase 2
// import ForwardingAddressSection from "@/components/modules/dashboard/SettingsComponent/General/ForwardingAddressSection";
import DeleteWorkspaceModal from "@/components/modules/dashboard/SettingsComponent/General/DeleteWorkspaceModal";

const TIMEZONES = [
  { label: "UTC", value: "UTC" },
  { label: "America/New_York (EST/EDT)", value: "America/New_York" },
  { label: "America/Chicago (CST/CDT)", value: "America/Chicago" },
  { label: "America/Denver (MST/MDT)", value: "America/Denver" },
  { label: "America/Los_Angeles (PST/PDT)", value: "America/Los_Angeles" },
  { label: "America/Toronto", value: "America/Toronto" },
  { label: "America/Vancouver", value: "America/Vancouver" },
  { label: "America/Sao_Paulo", value: "America/Sao_Paulo" },
  { label: "Europe/London (GMT/BST)", value: "Europe/London" },
  { label: "Europe/Paris (CET/CEST)", value: "Europe/Paris" },
  { label: "Europe/Berlin", value: "Europe/Berlin" },
  { label: "Europe/Moscow", value: "Europe/Moscow" },
  { label: "Asia/Dubai", value: "Asia/Dubai" },
  { label: "Asia/Kolkata (IST)", value: "Asia/Kolkata" },
  { label: "Asia/Dhaka (BST)", value: "Asia/Dhaka" },
  { label: "Asia/Bangkok", value: "Asia/Bangkok" },
  { label: "Asia/Singapore", value: "Asia/Singapore" },
  { label: "Asia/Shanghai", value: "Asia/Shanghai" },
  { label: "Asia/Tokyo", value: "Asia/Tokyo" },
  { label: "Asia/Seoul", value: "Asia/Seoul" },
  { label: "Australia/Sydney", value: "Australia/Sydney" },
  { label: "Pacific/Auckland", value: "Pacific/Auckland" },
];

const CURRENCIES = [
  { label: "USD — US Dollar", value: "USD" },
  { label: "EUR — Euro", value: "EUR" },
  { label: "GBP — British Pound", value: "GBP" },
  { label: "BDT — Bangladeshi Taka", value: "BDT" },
  { label: "INR — Indian Rupee", value: "INR" },
  { label: "CAD — Canadian Dollar", value: "CAD" },
  { label: "AUD — Australian Dollar", value: "AUD" },
  { label: "SGD — Singapore Dollar", value: "SGD" },
  { label: "AED — UAE Dirham", value: "AED" },
  { label: "SAR — Saudi Riyal", value: "SAR" },
  { label: "JPY — Japanese Yen", value: "JPY" },
  { label: "CNY — Chinese Yuan", value: "CNY" },
  { label: "BRL — Brazilian Real", value: "BRL" },
];

const LOCALES = [
  { label: "English (US)", value: "en-US" },
  { label: "English (UK)", value: "en-GB" },
  { label: "English (AU)", value: "en-AU" },
  { label: "Bengali (BD)", value: "bn-BD" },
  { label: "Hindi (IN)", value: "hi-IN" },
  { label: "French (FR)", value: "fr-FR" },
  { label: "German (DE)", value: "de-DE" },
  { label: "Spanish (ES)", value: "es-ES" },
  { label: "Portuguese (BR)", value: "pt-BR" },
  { label: "Arabic (AE)", value: "ar-AE" },
  { label: "Japanese (JP)", value: "ja-JP" },
  { label: "Chinese Simplified", value: "zh-CN" },
];

const DATE_FORMATS = [
  { label: "MM/DD/YYYY (e.g. 06/08/2026)", value: "MM/DD/YYYY" },
  { label: "DD/MM/YYYY (e.g. 08/06/2026)", value: "DD/MM/YYYY" },
  { label: "YYYY-MM-DD (e.g. 2026-06-08)", value: "YYYY-MM-DD" },
  { label: "DD MMM YYYY (e.g. 08 Jun 2026)", value: "DD MMM YYYY" },
  { label: "MMM DD, YYYY (e.g. Jun 08, 2026)", value: "MMM DD, YYYY" },
];

const SettingsGeneralComponent = () => {
  const router = useRouter();
  const [workspace, setWorkspace] = useState<WorkspaceItem | null>(null);
  const [saving, setSaving] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const loadWorkspace = useCallback(() => {
    const activeId = getActiveWorkspaceId();
    listWorkspaces()
      .then((list) => {
        const ws = (activeId ? list.find((w) => w.id === activeId) : null) ?? list[0] ?? null;
        setWorkspace(ws);
      })
      .catch(() => toast.error("Failed to load workspace settings"));
  }, []);

  // Initial load + reload when the active workspace changes
  useEffect(() => {
    loadWorkspace();
    const reload = () => {
      setWorkspace(null);
      loadWorkspace();
    };
    window.addEventListener("workspace-switched", reload);
    window.addEventListener("data-refresh", reload);
    return () => {
      window.removeEventListener("workspace-switched", reload);
      window.removeEventListener("data-refresh", reload);
    };
  }, [loadWorkspace]);

  const handleSubmit: SubmitHandler<FieldValues> = async (data) => {
    if (!workspace) return;
    setSaving(true);
    try {
      const updated = await updateWorkspace(workspace.id, {
        name: data.name,
        timezone: data.timezone,
        currency: data.currency,
        locale: data.locale,
        date_format: data.date_format,
      });
      setWorkspace(updated);
      toast.success("Workspace settings saved.");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to save settings");
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteWorkspace = async () => {
    if (!workspace) return;
    setDeleting(true);
    try {
      await deleteWorkspace(workspace.id);
      toast.success(`Workspace "${workspace.name}" deleted.`);
      // Switch to another available workspace, or go home
      const remaining = await listWorkspaces();
      if (remaining.length > 0) {
        const res = await switchWorkspace(remaining[0].id);
        document.cookie = `accessToken=${encodeURIComponent(res.access_token)}; path=/; SameSite=Lax`;
        window.dispatchEvent(new Event("workspace-switched"));
        router.push("/dashboard");
      } else {
        router.push("/");
      }
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to delete workspace");
      setDeleting(false);
    }
  };

  if (!workspace) {
    return (
      <div className="flex items-center justify-center py-20">
        <div className="w-6 h-6 border-2 border-[#f8a982] border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-10">
      <div>
        <h2 className="text-2xl font-bold text-foreground dark:text-white tracking-tight">
          General
        </h2>
        <p className="mt-1 text-sm text-muted-foreground">
          Manage your workspace name and regional preferences.
        </p>
      </div>

      <ReuseableForm
        key={workspace.id}
        onSubmit={handleSubmit}
        defaultValues={{
          name: workspace.name,
          timezone: workspace.timezone,
          currency: workspace.currency,
          locale: workspace.locale,
          date_format: workspace.date_format,
        }}
      >
        {/* Workspace Identity */}
        <section className="space-y-6 pb-8 border-b border-border/50">
          <h3 className="text-[13px] font-bold text-foreground dark:text-white uppercase tracking-widest">
            Workspace
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <ReuseableShadcnInput
              name="name"
              label="Workspace Name"
              type="text"
              placeholder="Enter workspace name"
            />
          </div>
        </section>

        {/* Regional Settings */}
        <section className="space-y-6 pt-8 pb-8 border-b border-border/50">
          <h3 className="text-[13px] font-bold text-foreground dark:text-white uppercase tracking-widest">
            Regional Preferences
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <ReuseableShadcnSelect
              name="timezone"
              label="Timezone"
              placeholder="Select timezone"
              options={TIMEZONES}
            />
            <ReuseableShadcnSelect
              name="currency"
              label="Currency"
              placeholder="Select currency"
              options={CURRENCIES}
            />
            <ReuseableShadcnSelect
              name="locale"
              label="Language / Locale"
              placeholder="Select locale"
              options={LOCALES}
            />
            <ReuseableShadcnSelect
              name="date_format"
              label="Date Format"
              placeholder="Select date format"
              options={DATE_FORMATS}
            />
          </div>
        </section>

        <div className="flex justify-end pt-4">
          <Button
            type="submit"
            disabled={saving}
            className="bg-[#1c1c1b] dark:bg-white/10 hover:bg-[#1c1c1b]/90 dark:hover:bg-white/15 text-white px-8 py-5 rounded-xl font-semibold transition-all shadow active:scale-95"
          >
            {saving ? "Saving…" : "Save Changes"}
          </Button>
        </div>
      </ReuseableForm>

      {/* Phase 2: Email Forwarding section is hidden for now — to be re-enabled in phase 2 */}
      {/* <ForwardingAddressSection /> */}

      {/* Danger Zone */}
      <section className="border border-red-500/20 rounded-2xl p-6 space-y-4">
        <div>
          <h3 className="text-[13px] font-bold text-red-500 uppercase tracking-widest">
            Danger Zone
          </h3>
          <p className="mt-2 text-sm text-muted-foreground">
            Permanently delete this workspace and all of its data. This action cannot be undone.
          </p>
        </div>
        <div className="flex items-center justify-between pt-2 border-t border-red-500/10">
          <div>
            <p className="text-sm font-semibold text-foreground dark:text-white">
              Delete this workspace
            </p>
            <p className="text-xs text-muted-foreground mt-0.5">
              Once deleted, all records, pipelines, and settings will be lost permanently.
            </p>
          </div>
          <Button
            variant="outline"
            onClick={() => setDeleteOpen(true)}
            className="ml-6 shrink-0 border-red-500/40 text-red-500 hover:bg-red-500/10 hover:border-red-500 rounded-xl px-5 transition-all"
          >
            Delete Workspace
          </Button>
        </div>
      </section>

      <DeleteWorkspaceModal
        isOpen={deleteOpen}
        workspaceName={workspace.name}
        isDeleting={deleting}
        onClose={() => setDeleteOpen(false)}
        onConfirm={() => {
          setDeleteOpen(false);
          handleDeleteWorkspace();
        }}
      />
    </div>
  );
};

export default SettingsGeneralComponent;
