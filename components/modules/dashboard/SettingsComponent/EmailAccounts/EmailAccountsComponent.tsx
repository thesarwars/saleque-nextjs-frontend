"use client";

import React, { useCallback, useEffect, useState } from "react";
import { toast } from "sonner";
import { Check, X } from "lucide-react";
import { useFormContext, type FieldValues, type SubmitHandler } from "react-hook-form";

import ReuseableForm from "@/components/shared/Form/ReuseableForm";
import ReuseableShadcnInput from "@/components/shared/Form/ReuseableShadcnInput";
import ReuseableShadcnSelect from "@/components/shared/Form/ReuseableShadcnSelect";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Skeleton } from "@/components/ui/skeleton";
import EmailIcon from "@/public/assets/saleque-icons/Email";

import {
  AppApiError,
  deleteEmailSetup,
  getEmailSetup,
  saveEmailSetup,
  setEmailSetupEnabled,
  testEmailConnection,
} from "@/lib/emailSetup/api";
import type { EmailSetupRead, EmailSetupTestResult, EmailSetupUpsert, MailSecurity } from "@/lib/emailSetup/types";

// ─── Static options ────────────────────────────────────────────────────────────

const SECURITY_OPTIONS: { label: string; value: MailSecurity }[] = [
  { label: "SSL/TLS", value: "ssl" },
  { label: "STARTTLS", value: "starttls" },
  { label: "None", value: "none" },
];

const DEFAULT_SMTP_PORT = 587;
const DEFAULT_IMAP_PORT = 993;
const DEFAULT_POP3_PORT = 995;

// ─── Helpers ────────────────────────────────────────────────────────────────────

function toPortNumber(value: unknown, fallback: number): number {
  const n = typeof value === "string" ? parseInt(value, 10) : typeof value === "number" ? value : NaN;
  return Number.isFinite(n) ? n : fallback;
}

/**
 * Builds an `EmailSetupUpsert` payload from raw react-hook-form values.
 *
 * SMTP, IMAP and POP3 are each independently optional — a section left
 * blank sends an empty `*_host`, which the backend treats as "not
 * configured / cleared" for that section. Password fields are left
 * `undefined` (omitted from the JSON body) when blank, so the backend
 * preserves the previously-saved password.
 */
function buildUpsertPayload(data: FieldValues): EmailSetupUpsert {
  return {
    email_address: (data.email_address ?? "").trim(),
    display_name: data.display_name?.trim() ? data.display_name.trim() : null,
    smtp_host: (data.smtp_host ?? "").trim(),
    smtp_port: toPortNumber(data.smtp_port, DEFAULT_SMTP_PORT),
    smtp_username: (data.smtp_username ?? "").trim(),
    smtp_password: data.smtp_password ? data.smtp_password : undefined,
    smtp_security: (data.smtp_security as MailSecurity) || "starttls",
    imap_host: (data.imap_host ?? "").trim(),
    imap_port: toPortNumber(data.imap_port, DEFAULT_IMAP_PORT),
    imap_username: (data.imap_username ?? "").trim(),
    imap_password: data.imap_password ? data.imap_password : undefined,
    imap_security: (data.imap_security as MailSecurity) || "ssl",
    pop3_host: (data.pop3_host ?? "").trim(),
    pop3_port: toPortNumber(data.pop3_port, DEFAULT_POP3_PORT),
    pop3_username: (data.pop3_username ?? "").trim(),
    pop3_password: data.pop3_password ? data.pop3_password : undefined,
    pop3_security: (data.pop3_security as MailSecurity) || "ssl",
  };
}

function buildDefaultValues(setup: EmailSetupRead | null) {
  return {
    email_address: setup?.email_address ?? "",
    display_name: setup?.display_name ?? "",
    smtp_host: setup?.smtp_host ?? "",
    smtp_port: String(setup?.smtp_port ?? DEFAULT_SMTP_PORT),
    smtp_username: setup?.smtp_username ?? "",
    smtp_password: "",
    smtp_security: setup?.smtp_security ?? "starttls",
    imap_host: setup?.imap_host ?? "",
    imap_port: String(setup?.imap_port ?? DEFAULT_IMAP_PORT),
    imap_username: setup?.imap_username ?? "",
    imap_password: "",
    imap_security: setup?.imap_security ?? "ssl",
    pop3_host: setup?.pop3_host ?? "",
    pop3_port: String(setup?.pop3_port ?? DEFAULT_POP3_PORT),
    pop3_username: setup?.pop3_username ?? "",
    pop3_password: "",
    pop3_security: setup?.pop3_security ?? "ssl",
  };
}

// ─── Test-connection result row ────────────────────────────────────────────────

function ProtocolResultRow({ label, ok, error }: { label: string; ok: boolean; error: string | null }) {
  return (
    <div className="flex items-start gap-2.5">
      {ok ? (
        <Check className="w-4 h-4 mt-0.5 text-green-500 shrink-0" />
      ) : (
        <X className="w-4 h-4 mt-0.5 text-rose-500 shrink-0" />
      )}
      <div className="min-w-0">
        <span className="text-sm font-medium text-foreground dark:text-white">{label}</span>
        {!ok && error && <p className="text-xs text-rose-500 mt-0.5 break-words">{error}</p>}
        {ok && <p className="text-xs text-muted-foreground mt-0.5">Connected successfully.</p>}
      </div>
    </div>
  );
}

// ─── Test-connection section (lives inside <ReuseableForm> to read live values) ─

type TestStatus = "idle" | "loading" | "done" | "error";

function TestConnectionSection() {
  const { getValues } = useFormContext();
  const [status, setStatus] = useState<TestStatus>("idle");
  const [result, setResult] = useState<EmailSetupTestResult | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  async function handleTest() {
    setStatus("loading");
    setResult(null);
    setErrorMsg(null);
    try {
      const payload = buildUpsertPayload(getValues());
      const res = await testEmailConnection(payload);
      setResult(res);
      setStatus("done");
    } catch (err) {
      setStatus("error");
      setErrorMsg(err instanceof AppApiError ? err.message : "Failed to test connection.");
    }
  }

  return (
    <div className="flex flex-col gap-4 rounded-xl border border-border/50 dark:border-white/10 bg-white dark:bg-[#111111] px-5 py-4">
      <div className="flex items-center justify-between gap-4">
        <div>
          <p className="text-sm font-semibold text-foreground dark:text-white">Test connection</p>
          <p className="text-xs text-muted-foreground mt-0.5">
            Verify the SMTP, IMAP and POP3 settings above without saving them.
          </p>
        </div>
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => void handleTest()}
          disabled={status === "loading"}
          className="shrink-0"
        >
          {status === "loading" ? "Testing…" : "Test Connection"}
        </Button>
      </div>

      {status === "done" && result && (result.smtp_tested || result.imap_tested || result.pop3_tested) && (
        <div className="flex flex-col gap-3 pt-3 border-t border-border/50 dark:border-white/5">
          {result.smtp_tested && (
            <ProtocolResultRow label="SMTP (outgoing)" ok={result.smtp_ok} error={result.smtp_error} />
          )}
          {result.imap_tested && (
            <ProtocolResultRow label="IMAP (incoming)" ok={result.imap_ok} error={result.imap_error} />
          )}
          {result.pop3_tested && (
            <ProtocolResultRow label="POP3 (incoming)" ok={result.pop3_ok} error={result.pop3_error} />
          )}
        </div>
      )}

      {status === "done" && result && !result.smtp_tested && !result.imap_tested && !result.pop3_tested && (
        <p className="text-xs text-muted-foreground pt-3 border-t border-border/50 dark:border-white/5">
          Nothing to test — enter SMTP, IMAP or POP3 settings first.
        </p>
      )}

      {status === "error" && errorMsg && (
        <p className="text-sm text-destructive pt-3 border-t border-border/50 dark:border-white/5">{errorMsg}</p>
      )}
    </div>
  );
}

// ─── Main component ───────────────────────────────────────────────────────────

const EmailAccountsComponent = () => {
  const [loading, setLoading] = useState(true);
  const [notAvailable, setNotAvailable] = useState(false);
  const [setup, setSetup] = useState<EmailSetupRead | null>(null);
  const [saving, setSaving] = useState(false);
  const [enabling, setEnabling] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const fetchSetup = useCallback(async () => {
    setLoading(true);
    try {
      const res = await getEmailSetup();
      setSetup(res);
      setNotAvailable(false);
    } catch (err: unknown) {
      if (err instanceof AppApiError && err.status === 422) {
        // Degraded — email account setup is not configured. Not an error.
        setNotAvailable(true);
      } else if (err instanceof AppApiError) {
        toast.error(err.message);
      } else {
        toast.error("Failed to load email account setup.");
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void fetchSetup();
  }, [fetchSetup]);

  const handleSubmit: SubmitHandler<FieldValues> = async (data) => {
    setSaving(true);
    try {
      const payload = buildUpsertPayload(data);
      const updated = await saveEmailSetup(payload);
      setSetup(updated);
      toast.success("Email account settings saved.");
    } catch (err) {
      toast.error(err instanceof AppApiError ? err.message : "Failed to save email account settings.");
    } finally {
      setSaving(false);
    }
  };

  async function handleToggleEnabled(next: boolean) {
    if (!setup) return;
    const prev = setup;
    setEnabling(true);
    setSetup((s) => (s ? { ...s, is_enabled: next } : s));
    try {
      const updated = await setEmailSetupEnabled(next);
      setSetup(updated);
    } catch (err) {
      setSetup(prev); // revert on error
      toast.error(err instanceof AppApiError ? err.message : "Failed to update status.");
    } finally {
      setEnabling(false);
    }
  }

  async function handleDelete() {
    if (!setup) return;
    const confirmed = window.confirm(
      "Remove this email account? Sending and syncing through this SMTP/IMAP/POP3 account will stop."
    );
    if (!confirmed) return;
    setDeleting(true);
    try {
      await deleteEmailSetup();
      toast.success("Email account removed.");
      setSetup(null);
    } catch (err) {
      toast.error(err instanceof AppApiError ? err.message : "Failed to remove email account.");
    } finally {
      setDeleting(false);
    }
  }

  // ── Render ─────────────────────────────────────────────────────────────────

  if (loading) {
    return (
      <div className="flex flex-col gap-10 max-w-4xl pb-10 animate-in fade-in duration-300">
        <div className="flex flex-col gap-2">
          <h2 className="text-2xl font-bold text-foreground dark:text-white tracking-tight">Email Account</h2>
          <p className="text-sm text-muted-foreground">Loading your email account setup…</p>
        </div>
        <Skeleton className="h-20 rounded-xl" />
        <Skeleton className="h-64 rounded-xl" />
      </div>
    );
  }

  if (notAvailable) {
    return (
      <div className="flex flex-col gap-10 max-w-4xl pb-10">
        <div className="flex flex-col gap-2">
          <h2 className="text-2xl font-bold text-foreground dark:text-white tracking-tight">Email Account</h2>
          <p className="text-sm text-muted-foreground">
            Connect a personal SMTP/IMAP/POP3 account to send and receive email from Saleque.
          </p>
        </div>
        <div className="flex items-center gap-3 rounded-xl border border-border/50 dark:border-white/10 bg-muted/30 dark:bg-white/5 px-5 py-4">
          <div className="w-10 h-10 rounded-lg bg-white dark:bg-[#111111] border border-border/50 flex items-center justify-center shrink-0">
            <EmailIcon width={20} height={20} className="text-muted-foreground" />
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-semibold text-foreground dark:text-white">Email account setup</p>
            <p className="text-xs text-muted-foreground mt-0.5">
              Not available yet. This workspace has not configured email account setup.
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-10 max-w-4xl pb-10">
      <div className="flex flex-col gap-2">
        <h2 className="text-2xl font-bold text-foreground dark:text-white tracking-tight">Email Account</h2>
        <p className="text-sm text-muted-foreground">
          Configure outgoing (SMTP) and incoming (IMAP or POP3) mail — at least one section is required.
        </p>
      </div>

      {/* Status card — only meaningful once a setup exists */}
      {setup && (
        <div className="flex items-center gap-3 rounded-xl border border-border/50 dark:border-white/10 bg-white dark:bg-[#111111] px-5 py-4">
          <div className="w-10 h-10 rounded-lg bg-muted/50 dark:bg-white/5 border border-border/50 flex items-center justify-center shrink-0">
            <EmailIcon width={20} height={20} className="text-muted-foreground" />
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-semibold text-foreground dark:text-white">
              {setup.is_enabled ? "Email account enabled" : "Email account disabled"}
            </p>
            <div className="text-xs text-muted-foreground mt-0.5 flex flex-col gap-0.5">
              {setup.last_tested_at && (
                <span>
                  Last tested {new Date(setup.last_tested_at).toLocaleString()} —{" "}
                  <span
                    className={
                      setup.last_test_status === "success"
                        ? "text-green-600 dark:text-green-400"
                        : "text-rose-600 dark:text-rose-400"
                    }
                  >
                    {setup.last_test_status === "success" ? "success" : "failure"}
                  </span>
                  {setup.last_test_status === "failure" && setup.last_test_error
                    ? ` (${setup.last_test_error})`
                    : ""}
                </span>
              )}
              {setup.last_synced_at && <span>Last synced {new Date(setup.last_synced_at).toLocaleString()}.</span>}
            </div>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <span className="text-xs text-muted-foreground">Enable this account</span>
            <Switch
              checked={setup.is_enabled}
              disabled={enabling}
              onCheckedChange={(next) => void handleToggleEnabled(next)}
              aria-label="Enable this email account"
            />
          </div>
        </div>
      )}

      <ReuseableForm key={setup?.id ?? "new"} onSubmit={handleSubmit} defaultValues={buildDefaultValues(setup)}>
        <div className="flex flex-col gap-8">
          {/* Sender */}
          <section className="space-y-6 pb-8 border-b border-border/50">
            <h3 className="text-[13px] font-bold text-foreground dark:text-white uppercase tracking-widest">
              Sender
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <ReuseableShadcnInput
                name="email_address"
                label="Email Address"
                type="email"
                placeholder="you@example.com"
              />
              <ReuseableShadcnInput
                name="display_name"
                label="Display Name"
                type="text"
                placeholder="Jane Doe"
              />
            </div>
          </section>

          {/* SMTP */}
          <section className="space-y-6 pb-8 border-b border-border/50">
            <div>
              <h3 className="text-[13px] font-bold text-foreground dark:text-white uppercase tracking-widest">
                Outgoing Mail (SMTP)
              </h3>
              <p className="text-xs text-muted-foreground mt-1">Optional — leave blank to skip.</p>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <ReuseableShadcnInput name="smtp_host" label="SMTP Host" type="text" placeholder="smtp.example.com" />
              <ReuseableShadcnInput name="smtp_port" label="SMTP Port" type="number" placeholder="587" />
              <ReuseableShadcnInput
                name="smtp_username"
                label="SMTP Username"
                type="text"
                placeholder="you@example.com"
              />
              <ReuseableShadcnInput
                name="smtp_password"
                label="SMTP Password"
                type="password"
                isPassword
                placeholder={setup?.has_smtp_password ? "••••••• (unchanged)" : "Enter SMTP password"}
              />
              <ReuseableShadcnSelect
                name="smtp_security"
                label="SMTP Security"
                placeholder="Select security"
                options={SECURITY_OPTIONS}
              />
            </div>
          </section>

          {/* IMAP */}
          <section className="space-y-6 pb-8 border-b border-border/50">
            <div>
              <h3 className="text-[13px] font-bold text-foreground dark:text-white uppercase tracking-widest">
                Incoming Mail (IMAP)
              </h3>
              <p className="text-xs text-muted-foreground mt-1">Optional — leave blank to skip.</p>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <ReuseableShadcnInput name="imap_host" label="IMAP Host" type="text" placeholder="imap.example.com" />
              <ReuseableShadcnInput name="imap_port" label="IMAP Port" type="number" placeholder="993" />
              <ReuseableShadcnInput
                name="imap_username"
                label="IMAP Username"
                type="text"
                placeholder="you@example.com"
              />
              <ReuseableShadcnInput
                name="imap_password"
                label="IMAP Password"
                type="password"
                isPassword
                placeholder={setup?.has_imap_password ? "••••••• (unchanged)" : "Enter IMAP password"}
              />
              <ReuseableShadcnSelect
                name="imap_security"
                label="IMAP Security"
                placeholder="Select security"
                options={SECURITY_OPTIONS}
              />
            </div>
          </section>

          {/* POP3 */}
          <section className="space-y-6 pb-8 border-b border-border/50">
            <div>
              <h3 className="text-[13px] font-bold text-foreground dark:text-white uppercase tracking-widest">
                Incoming Mail (POP3)
              </h3>
              <p className="text-xs text-muted-foreground mt-1">Optional — leave blank to skip.</p>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <ReuseableShadcnInput name="pop3_host" label="POP3 Host" type="text" placeholder="pop.example.com" />
              <ReuseableShadcnInput name="pop3_port" label="POP3 Port" type="number" placeholder="995" />
              <ReuseableShadcnInput
                name="pop3_username"
                label="POP3 Username"
                type="text"
                placeholder="you@example.com"
              />
              <ReuseableShadcnInput
                name="pop3_password"
                label="POP3 Password"
                type="password"
                isPassword
                placeholder={setup?.has_pop3_password ? "••••••• (unchanged)" : "Enter POP3 password"}
              />
              <ReuseableShadcnSelect
                name="pop3_security"
                label="POP3 Security"
                placeholder="Select security"
                options={SECURITY_OPTIONS}
              />
            </div>
          </section>

          <TestConnectionSection />

          <div className="flex justify-end pt-4">
            <Button
              type="submit"
              disabled={saving}
              className="bg-[#1c1c1b] dark:bg-white/10 hover:bg-[#1c1c1b]/90 dark:hover:bg-white/15 text-white px-8 py-5 rounded-xl font-semibold transition-all shadow active:scale-95"
            >
              {saving ? "Saving…" : "Save Changes"}
            </Button>
          </div>
        </div>
      </ReuseableForm>

      {/* Danger Zone */}
      {setup && (
        <section className="border border-red-500/20 rounded-2xl p-6 space-y-4">
          <div>
            <h3 className="text-[13px] font-bold text-red-500 uppercase tracking-widest">Danger Zone</h3>
            <p className="mt-2 text-sm text-muted-foreground">
              Remove this email account. This action cannot be undone.
            </p>
          </div>
          <div className="flex items-center justify-between pt-2 border-t border-red-500/10">
            <div>
              <p className="text-sm font-semibold text-foreground dark:text-white">Remove email account</p>
              <p className="text-xs text-muted-foreground mt-0.5">
                Sending and syncing through this SMTP/IMAP/POP3 account will stop immediately.
              </p>
            </div>
            <Button
              variant="outline"
              onClick={() => void handleDelete()}
              disabled={deleting}
              className="ml-6 shrink-0 border-red-500/40 text-red-500 hover:bg-red-500/10 hover:border-red-500 rounded-xl px-5 transition-all"
            >
              {deleting ? "Removing…" : "Remove email account"}
            </Button>
          </div>
        </section>
      )}
    </div>
  );
};

export default EmailAccountsComponent;
