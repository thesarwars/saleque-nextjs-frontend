/**
 * Types for the per-user Email Account (SMTP + IMAP/POP3) setup module.
 *
 * Mirrors the backend `EmailSetup*` schemas exactly (snake_case, field for
 * field) — passwords are write-only and never returned by the API; presence
 * is signalled via `has_smtp_password` / `has_imap_password` /
 * `has_pop3_password` on read.
 *
 * SMTP, IMAP and POP3 are each independently optional — a setup may
 * configure any non-empty combination of sections (the backend enforces
 * "at least one").
 */

export type MailSecurity = "ssl" | "starttls" | "none";

/** Response shape for `GET /api/internal/email-setup` (non-null case). */
export interface EmailSetupRead {
  id: string;
  email_address: string;
  display_name: string | null;
  smtp_host: string | null;
  smtp_port: number | null;
  smtp_username: string | null;
  smtp_security: MailSecurity | null;
  imap_host: string | null;
  imap_port: number | null;
  imap_username: string | null;
  imap_security: MailSecurity | null;
  pop3_host: string | null;
  pop3_port: number | null;
  pop3_username: string | null;
  pop3_security: MailSecurity | null;
  is_enabled: boolean;
  has_smtp_password: boolean;
  has_imap_password: boolean;
  has_pop3_password: boolean;
  last_tested_at: string | null;
  last_test_status: "success" | "failure" | null;
  last_test_error: string | null;
  last_synced_at: string | null;
  created_at: string;
  updated_at: string;
}

/** Request body for `PUT /api/internal/email-setup` and `POST /api/internal/email-setup/test`. */
export interface EmailSetupUpsert {
  email_address: string;
  display_name?: string | null;
  smtp_host?: string;
  smtp_port?: number;
  smtp_username?: string;
  smtp_password?: string | null;
  smtp_security?: MailSecurity;
  imap_host?: string;
  imap_port?: number;
  imap_username?: string;
  imap_password?: string | null;
  imap_security?: MailSecurity;
  pop3_host?: string;
  pop3_port?: number;
  pop3_username?: string;
  pop3_password?: string | null;
  pop3_security?: MailSecurity;
  is_enabled?: boolean;
}

/** Response shape for `POST /api/internal/email-setup/test`. */
export interface EmailSetupTestResult {
  ok: boolean;
  smtp_tested: boolean;
  smtp_ok: boolean;
  smtp_error: string | null;
  imap_tested: boolean;
  imap_ok: boolean;
  imap_error: string | null;
  pop3_tested: boolean;
  pop3_ok: boolean;
  pop3_error: string | null;
}
