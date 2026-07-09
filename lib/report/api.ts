import { API_PROXY_PREFIX } from "@/lib/api/config";
import { getClientAccessToken } from "@/lib/auth/userProfile";
import { getNewAccessToken } from "@/services/authServices";
import type {
  ReportCreate,
  ReportDefinition,
  ReportFilter,
  ReportKind,
  ReportListOut,
  ReportOut,
  ReportRunOut,
  ReportUpdate,
  Dimension,
  Measure,
  FilterOp,
  PeriodBucket,
} from "@/lib/report/types";
import { REPORTS, reportPath, runPath } from "@/lib/report/routes";
import {
  dimensionsFor,
  measuresFor,
  filterFieldsFor,
  FILTER_OPS,
  PERIOD_BUCKET_OPTIONS,
  requiresPeriodBucket,
} from "@/lib/report/allowlist";

// ─── Typed API error (exposes backend error.code) ────────────────────────────

export class AppApiError extends Error {
  readonly code: string;
  readonly status: number;
  constructor(message: string, code: string, status: number) {
    super(message);
    this.name = "AppApiError";
    this.code = code;
    this.status = status;
  }
}

// ─── Internal fetch helpers (mirrors lib/analytics/api.ts) ───────────────────

function authHeaders(): HeadersInit {
  const token = getClientAccessToken();
  return token ? { Authorization: `Bearer ${token}` } : {};
}

async function doFetch(path: string, options?: RequestInit): Promise<Response> {
  return fetch(`${API_PROXY_PREFIX}${path}`, {
    credentials: "include",
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...authHeaders(),
      ...(options?.headers ?? {}),
    },
  });
}

async function _retryOn401(
  path: string,
  options: RequestInit | undefined,
  res: Response
): Promise<Response> {
  if (res.status !== 401) return res;
  try {
    const newToken = await getNewAccessToken();
    if (newToken) {
      document.cookie = `accessToken=${encodeURIComponent(newToken)}; path=/; SameSite=Lax`;
      return await doFetch(path, options);
    }
  } catch {
    // fall through
  }
  return res;
}

async function apiFetch<T>(path: string, options?: RequestInit): Promise<T> {
  let res = await doFetch(path, options);
  res = await _retryOn401(path, options, res);
  if (!res.ok) {
    const body = (await res.json().catch(() => ({}))) as {
      error?: { code?: string; message?: string };
      detail?: string | { message?: string };
    };
    const code = body?.error?.code ?? "E_UNKNOWN";
    const message =
      body?.error?.message ??
      (typeof body?.detail === "string" ? body.detail : body?.detail?.message) ??
      "Request failed";
    throw new AppApiError(message, code, res.status);
  }
  const text = await res.text();
  return text ? (JSON.parse(text) as T) : ({} as T);
}

// ─── Report API ───────────────────────────────────────────────────────────────

/** GET /reports — list all saved reports for the current workspace. */
export async function listReports(): Promise<ReportListOut> {
  return apiFetch<ReportListOut>(REPORTS);
}

/** GET /reports/:id — fetch a single saved report by ID. */
export async function getReport(id: string): Promise<ReportOut> {
  return apiFetch<ReportOut>(reportPath(id));
}

/**
 * POST /reports — create a new saved report.
 *
 * Returns the created ReportOut (201 from backend; apiFetch handles status).
 */
export async function createReport(body: ReportCreate): Promise<ReportOut> {
  return apiFetch<ReportOut>(REPORTS, {
    method: "POST",
    body: JSON.stringify(body),
  });
}

/** PATCH /reports/:id — partial update of a saved report's name, definition, or visibility. */
export async function updateReport(
  id: string,
  body: ReportUpdate
): Promise<ReportOut> {
  return apiFetch<ReportOut>(reportPath(id), {
    method: "PATCH",
    body: JSON.stringify(body),
  });
}

/**
 * DELETE /reports/:id — permanently remove a saved report (204 no body).
 *
 * apiFetch returns {} on empty body, so we cast to void here.
 */
export async function deleteReport(id: string): Promise<void> {
  await apiFetch<Record<string, never>>(reportPath(id), { method: "DELETE" });
}

/**
 * POST /reports/:id/run?format=json — execute the stored report definition
 * and return aggregated rows + totals.
 *
 * NOTE: chart_config is always {} from the backend — derive charts from rows
 * + definition in the caller instead of reading chart_config.
 */
export async function runReport(id: string): Promise<ReportRunOut> {
  return apiFetch<ReportRunOut>(`${runPath(id)}?format=json`, {
    method: "POST",
  });
}

/**
 * POST /reports/:id/run?format=csv — export the report as a CSV file.
 *
 * Uses raw doFetch + _retryOn401 (not apiFetch) because the response body is
 * CSV bytes, not JSON. Triggers a browser download via a temporary object URL.
 * Safe to call only in a browser context — no-ops during SSR.
 *
 * @param id       - Report ID (UUIDv7).
 * @param filename - Override download filename; defaults to `report-<id>.csv`
 *                   or the value extracted from Content-Disposition if present.
 */
export async function exportReportCsv(
  id: string,
  filename?: string
): Promise<void> {
  if (typeof window === "undefined") return;

  const url = `${runPath(id)}?format=csv`;
  const opts: RequestInit = { method: "POST" };

  let res = await doFetch(url, opts);
  res = await _retryOn401(url, opts, res);

  if (!res.ok) {
    const errBody = (await res.json().catch(() => ({}))) as {
      error?: { code?: string; message?: string };
      detail?: string | { message?: string };
    };
    const code = errBody?.error?.code ?? "E_UNKNOWN";
    const message =
      errBody?.error?.message ??
      (typeof errBody?.detail === "string"
        ? errBody.detail
        : errBody?.detail?.message) ??
      "CSV export failed";
    throw new AppApiError(message, code, res.status);
  }

  // Derive filename from Content-Disposition if present, otherwise fall back.
  let downloadName = filename ?? `report-${id}.csv`;
  const disposition = res.headers.get("Content-Disposition");
  if (!filename && disposition) {
    const match = /filename[^;=\n]*=(?:"([^"]+)"|([^;\n]+))/i.exec(
      disposition
    );
    if (match) {
      downloadName = (match[1] ?? match[2] ?? downloadName).trim();
    }
  }

  const blob = await res.blob();
  const objectUrl = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = objectUrl;
  anchor.download = downloadName;
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
  URL.revokeObjectURL(objectUrl);
}

// ─── parseDefinition ──────────────────────────────────────────────────────────

const VALID_KINDS: ReportKind[] = ["deal", "lead", "task", "activity"];

function isReportKind(v: unknown): v is ReportKind {
  return typeof v === "string" && (VALID_KINDS as string[]).includes(v);
}

function isDimension(v: unknown, kind: ReportKind): v is Dimension {
  return (
    typeof v === "string" &&
    (dimensionsFor(kind) as string[]).includes(v)
  );
}

function isMeasure(v: unknown, kind: ReportKind): v is Measure {
  return (
    typeof v === "string" &&
    (measuresFor(kind) as string[]).includes(v)
  );
}

function isFilterOp(v: unknown): v is FilterOp {
  return typeof v === "string" && (FILTER_OPS as string[]).includes(v);
}

function isPeriodBucket(v: unknown): v is PeriodBucket {
  return (
    typeof v === "string" &&
    (PERIOD_BUCKET_OPTIONS as string[]).includes(v)
  );
}

/**
 * Convert ReportOut.definition (raw JSONB from the API) into a fully typed,
 * validated ReportDefinition.
 *
 * Throws AppApiError (code 'E_REPORT_DEFINITION', status 422) when the shape
 * violates the per-kind allowlists or required fields are missing.
 */
export function parseDefinition(raw: Record<string, unknown>): ReportDefinition {
  function fail(msg: string): never {
    throw new AppApiError(msg, "E_REPORT_DEFINITION", 422);
  }

  // kind
  const kind = raw.kind;
  if (!isReportKind(kind)) {
    fail(
      `Invalid report kind: ${String(kind)}. Expected one of ${VALID_KINDS.join(", ")}.`
    );
  }

  // dimensions
  const rawDims = raw.dimensions;
  if (!Array.isArray(rawDims)) {
    fail("ReportDefinition.dimensions must be an array.");
  }
  const dimensions: Dimension[] = [];
  for (const d of rawDims) {
    if (!isDimension(d, kind)) {
      fail(
        `Invalid dimension "${String(d)}" for kind "${kind}". Allowed: ${dimensionsFor(kind).join(", ")}.`
      );
    }
    dimensions.push(d);
  }

  // measures (non-empty)
  const rawMeasures = raw.measures;
  if (!Array.isArray(rawMeasures) || rawMeasures.length === 0) {
    fail("ReportDefinition.measures must be a non-empty array.");
  }
  const measures: Measure[] = [];
  for (const m of rawMeasures) {
    if (!isMeasure(m, kind)) {
      fail(
        `Invalid measure "${String(m)}" for kind "${kind}". Allowed: ${measuresFor(kind).join(", ")}.`
      );
    }
    measures.push(m);
  }

  // filters (default [])
  const rawFilters: unknown = raw.filters ?? [];
  if (!Array.isArray(rawFilters)) {
    fail("ReportDefinition.filters must be an array.");
  }
  const filters: ReportFilter[] = [];
  const allowedFields = filterFieldsFor(kind);
  for (const f of rawFilters) {
    if (typeof f !== "object" || f === null) {
      fail("Each filter entry must be an object.");
    }
    const filter = f as Record<string, unknown>;
    const field = filter.field;
    const op = filter.op;
    const value = filter.value;

    if (typeof field !== "string" || !allowedFields.includes(field)) {
      fail(
        `Invalid filter field "${String(field)}" for kind "${kind}". Allowed: ${allowedFields.join(", ")}.`
      );
    }
    if (!isFilterOp(op)) {
      fail(
        `Invalid filter op "${String(op)}". Allowed: ${FILTER_OPS.join(", ")}.`
      );
    }
    filters.push({ field, op, value });
  }

  // period_bucket: required when date_period is a dimension
  const period_bucket: PeriodBucket | undefined = raw.period_bucket !== undefined
    ? (() => {
        if (!isPeriodBucket(raw.period_bucket)) {
          fail(
            `Invalid period_bucket "${String(raw.period_bucket)}". Allowed: ${PERIOD_BUCKET_OPTIONS.join(", ")}.`
          );
        }
        return raw.period_bucket;
      })()
    : undefined;

  if (requiresPeriodBucket(dimensions) && !period_bucket) {
    fail(
      "ReportDefinition.period_bucket is required when dimensions includes \"date_period\"."
    );
  }

  // date_from / date_to — pass through if present as strings
  const date_from =
    typeof raw.date_from === "string" ? raw.date_from : undefined;
  const date_to =
    typeof raw.date_to === "string" ? raw.date_to : undefined;

  const result: ReportDefinition = {
    kind,
    dimensions,
    measures,
    filters,
  };

  if (date_from !== undefined) result.date_from = date_from;
  if (date_to !== undefined) result.date_to = date_to;
  if (period_bucket !== undefined) result.period_bucket = period_bucket;

  return result;
}
