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
  created_at: string
  updated_at: string
}

export interface ColumnMapping {
  column: string
  target: string
}

export interface ImportPreviewResponse {
  columns: string[]
  sample_rows: Array<Record<string, string>>
  suggested_mappings: ColumnMapping[]
  upload_token: string
  /** Total data rows in the file (what the import will see as `total`). */
  total_rows: number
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
}

export interface JobEnqueueResponse {
  job_id: string
  status: string
}

export const BUILTIN_FIELD_LABELS: Record<CsvRecordType, Record<string, string>> = {
  leads: {
    full_name: "Full Name",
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
