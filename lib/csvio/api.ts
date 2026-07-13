import { API_PROXY_PREFIX } from "@/lib/api/config"
import { getClientAccessToken } from "@/lib/auth/userProfile"
import { getNewAccessToken } from "@/services/authServices"
import type {
  CsvJob,
  CsvJobKind,
  ExportRunIn,
  ImportPreviewResponse,
  ImportRunIn,
  ImportValidateIn,
  ImportValidateResponse,
  JobEnqueueResponse,
} from "@/lib/csvio/types"

function authHeaders(): HeadersInit {
  const token = getClientAccessToken()
  return token ? { Authorization: `Bearer ${token}` } : {}
}

async function doFetch(path: string, options?: RequestInit): Promise<Response> {
  return fetch(`${API_PROXY_PREFIX}${path}`, {
    credentials: "include",
    headers: {
      "Content-Type": "application/json",
      ...authHeaders(),
      ...(options?.headers ?? {}),
    },
    ...options,
  })
}

async function apiFetch<T>(path: string, options?: RequestInit): Promise<T> {
  let res = await doFetch(path, options)
  if (res.status === 401) {
    try {
      const newToken = await getNewAccessToken()
      if (newToken) {
        document.cookie = `accessToken=${encodeURIComponent(newToken)}; path=/; SameSite=Lax`
        res = await doFetch(path, options)
      }
    } catch {
      // fall through to error below
    }
  }
  if (!res.ok) {
    const body = await res.json().catch(() => ({}))
    throw new Error(
      body?.error?.message ??
        body?.detail?.message ??
        (typeof body?.detail === "string" ? body.detail : undefined) ??
        "Request failed"
    )
  }
  const text = await res.text()
  return text ? (JSON.parse(text) as T) : ({} as T)
}

/** Rewrite local /api/internal/ download URLs to the Next.js proxy path. */
export function resolveJobDownloadUrl(url: string | null): string | null {
  if (!url) return null
  if (url.startsWith("/api/internal/")) {
    return url.replace("/api/internal/", `${API_PROXY_PREFIX}/`)
  }
  return url
}

export async function previewImport(
  recordType: string,
  file: File,
  noHeader = false,
  sheet?: string | null
): Promise<ImportPreviewResponse> {
  const token = getClientAccessToken()
  const headers: HeadersInit = token ? { Authorization: `Bearer ${token}` } : {}

  const form = new FormData()
  form.append("file", file)
  form.append("no_header", noHeader ? "true" : "false")
  // Omitted for CSV, and for the first preview of an XLSX — the backend then
  // reads the first worksheet that has data.
  if (sheet) form.append("sheet", sheet)

  let res = await fetch(`${API_PROXY_PREFIX}/${recordType}/import/preview`, {
    method: "POST",
    credentials: "include",
    headers,
    body: form,
  })

  if (res.status === 401) {
    try {
      const newToken = await getNewAccessToken()
      if (newToken) {
        document.cookie = `accessToken=${encodeURIComponent(newToken)}; path=/; SameSite=Lax`
        res = await fetch(`${API_PROXY_PREFIX}/${recordType}/import/preview`, {
          method: "POST",
          credentials: "include",
          headers: { Authorization: `Bearer ${newToken}` },
          body: form,
        })
      }
    } catch {
      // fall through
    }
  }

  if (!res.ok) {
    const body = await res.json().catch(() => ({}))
    throw new Error(
      body?.error?.message ??
        body?.detail?.message ??
        (typeof body?.detail === "string" ? body.detail : undefined) ??
        "Preview failed"
    )
  }

  return res.json() as Promise<ImportPreviewResponse>
}

export async function runImport(
  recordType: string,
  body: ImportRunIn
): Promise<JobEnqueueResponse> {
  return apiFetch<JobEnqueueResponse>(`/${recordType}/import/run`, {
    method: "POST",
    body: JSON.stringify(body),
  })
}

/**
 * Run a failed import again with its stored file and mapping.
 *
 * The worker resumes after the rows an earlier attempt committed, so retrying a
 * partially-imported job does not duplicate them.
 */
export async function retryImport(
  recordType: string,
  jobId: string
): Promise<JobEnqueueResponse> {
  return apiFetch<JobEnqueueResponse>(`/${recordType}/import/jobs/${jobId}/retry`, {
    method: "POST",
  })
}

/** Dry-run validation of the mapped columns against the stored upload. */
export async function validateImport(
  recordType: string,
  body: ImportValidateIn
): Promise<ImportValidateResponse> {
  return apiFetch<ImportValidateResponse>(`/${recordType}/import/validate`, {
    method: "POST",
    body: JSON.stringify(body),
  })
}

/** Release a previewed upload the user abandoned without importing. */
export async function discardImport(
  recordType: string,
  uploadToken: string
): Promise<void> {
  await apiFetch<void>(`/${recordType}/import/discard`, {
    method: "POST",
    body: JSON.stringify({ upload_token: uploadToken }),
  })
}

export async function exportRecords(
  recordType: string,
  body?: ExportRunIn
): Promise<JobEnqueueResponse> {
  return apiFetch<JobEnqueueResponse>(`/${recordType}/export`, {
    method: "POST",
    body: JSON.stringify(body ?? {}),
  })
}

export async function getCsvJob(jobId: string): Promise<CsvJob> {
  return apiFetch<CsvJob>(`/jobs/${jobId}`)
}

export async function listCsvJobs(params?: {
  kind?: CsvJobKind
  /** Plural, matching the record endpoints: "leads" | "accounts" | "deals". */
  recordType?: string
  limit?: number
}): Promise<CsvJob[]> {
  const qs = new URLSearchParams()
  if (params?.kind) qs.set("kind", params.kind)
  if (params?.recordType) qs.set("record_type", params.recordType)
  if (params?.limit) qs.set("limit", String(params.limit))
  const query = qs.toString()
  return apiFetch<CsvJob[]>(`/jobs${query ? `?${query}` : ""}`)
}
