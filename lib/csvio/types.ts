export type CsvJobStatus = "pending" | "running" | "completed" | "failed"
export type CsvJobKind = "import" | "export"
export type CsvRecordType = "leads" | "accounts" | "deals"

export interface CsvJob {
  id: string
  kind: CsvJobKind
  record_type: string
  /** Display name (uploaded file name, user-editable); null for older jobs. */
  name: string | null
  status: CsvJobStatus
  total: number
  processed: number
  created: number
  updated: number
  skipped: number
  error: number
  download_url: string | null
  error_message: string | null
  /**
   * A failed import that kept its file and column mapping, so it can be run
   * again without re-uploading. False for exports, for anything not failed,
   * and for imports created before the settings were stored.
   */
  can_retry: boolean
  created_at: string
  updated_at: string
}

export interface ColumnMapping {
  column: string
  target: string
}

/**
 * How sure the mapping engine is about a suggestion.
 *
 * `exact`/`high` came from the column header and can be applied silently.
 * `medium` (a typo like "emial") and `low` (inferred from the cell values
 * alone, e.g. a headerless file) want the user's eye before import.
 */
export type MappingConfidence = "exact" | "high" | "medium" | "low" | "unmapped"

export interface SuggestedMapping extends ColumnMapping {
  confidence: MappingConfidence
}

export interface ImportPreviewResponse {
  columns: string[]
  sample_rows: Array<Record<string, string>>
  suggested_mappings: SuggestedMapping[]
  upload_token: string
  /** Total data rows in the file (what the import will see as `total`). */
  total_rows: number
  /** Worksheet names — XLSX uploads only; empty for CSV. */
  sheets: string[]
  /** The sheet the columns and rows came from. Null for CSV. */
  sheet: string | null
}

export interface ExportRunIn {
  ids?: string[]
  include_custom_fields?: boolean
  include_tags?: boolean
}

export interface DedupeConfig {
  on_match: "skip" | "update"
}

export interface ImportRunIn {
  upload_token: string
  mappings: ColumnMapping[]
  /** Display name for the job — prefilled with the file name, user-editable. */
  name?: string | null
  dedupe?: DedupeConfig
  defaults?: Record<string, string>
  no_header?: boolean
  /** XLSX worksheet to import; omit to read the first sheet with data. */
  sheet?: string | null
  /** Cell fixes from the Validate step: {row: {csv_column: new value}}. */
  row_edits?: Record<number, Record<string, string>>
  /** Rows removed in the Validate step. */
  deleted_rows?: number[]
}

export interface ImportValidateIn {
  upload_token: string
  mappings: ColumnMapping[]
  no_header?: boolean
  /** Must match the sheet the import will read, or the preview lies. */
  sheet?: string | null
  /** Options-step defaults (pipeline_id/stage_id for deals) — validation resolves like the import. */
  defaults?: Record<string, string>
  row_edits?: Record<number, Record<string, string>>
  deleted_rows?: number[]
}

export interface RowIssueItem {
  column: string
  /** Mapping target: builtin field name, "cf:<id>", or "tags". */
  field: string
  message: string
  severity: "error" | "warning"
}

export interface RowIssue {
  row: number
  /** {csv_column: value} for the mapped columns only. */
  values: Record<string, string>
  errors: RowIssueItem[]
}

export interface ImportValidateResponse {
  total_rows: number
  valid_rows: number
  issue_rows: number
  /** Required fields (e.g. full_name) missing from the mappings entirely. */
  missing_required: string[]
  issues: RowIssue[]
  truncated: boolean
  /**
   * Rows matching an existing record under the import dedupe rules (email
   * for leads, name for accounts; 0 for deals). Handled by the Options
   * dedupe choice at import time — informational, not issues.
   */
  duplicate_rows: number
}

export interface JobEnqueueResponse {
  job_id: string
  status: string
}

export const BUILTIN_FIELD_LABELS: Record<CsvRecordType, Record<string, string>> = {
  leads: {
    first_name: "First Name",
    last_name: "Last Name",
    company_name: "Company Name",
    title: "Job Title",
    email: "Email",
    phone: "Phone",
    linkedin_url: "LinkedIn URL",
    status: "Status",
    source: "Source",
    deal_potential_cents: "Deal Potential",
    currency: "Currency",
    next_action: "Next Action",
    notes: "Notes",
  },
  accounts: {
    name: "Name",
    region: "Region",
    industry: "Industry",
    segment: "Segment",
    status: "Status",
    size_employees: "Employees",
    revenue_cents: "Annual Revenue",
    email: "Email",
    phone: "Phone",
    website: "Website",
    address: "Address",
  },
  deals: {
    name: "Deal Name",
    amount_cents: "Amount",
    currency: "Currency",
    priority: "Priority",
    source: "Source",
    contact_name: "Contact Name",
    contact_email: "Contact Email",
    pipeline: "Pipeline",
    stage: "Stage",
    close_date: "Close Date",
  },
}
