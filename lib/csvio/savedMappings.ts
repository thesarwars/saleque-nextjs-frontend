/**
 * Remembers the column mapping a user confirmed for a given file shape.
 *
 * People import the same export every week. Fingerprinting the header set lets
 * us re-apply their last confirmed mapping instead of making them redo it, and
 * a confirmed mapping is better evidence than anything the engine can infer.
 *
 * Stored per record type in localStorage. It is a convenience cache, not a
 * source of truth: anything unreadable, stale, or naming a column the file no
 * longer has is discarded rather than trusted.
 */

import type { CsvRecordType } from "./types"

const KEY_PREFIX = "saleque:csv-mapping"

/** target field -> source column */
export type SavedMapping = Record<string, string>

/**
 * A stable id for a set of headers, order-insensitive.
 *
 * Column order changes between exports of the same report, so it must not
 * affect the fingerprint. A collision only means we offer a mapping whose
 * columns are then checked against the file, so the cost is bounded.
 */
export function fingerprintColumns(columns: string[]): string {
  const normalized = columns
    .map((c) => c.trim().toLowerCase())
    .sort()
    .join("|")

  let hash = 5381
  for (let i = 0; i < normalized.length; i++) {
    hash = ((hash << 5) + hash + normalized.charCodeAt(i)) | 0
  }
  return (hash >>> 0).toString(16)
}

function storageKey(recordType: CsvRecordType, fingerprint: string): string {
  return `${KEY_PREFIX}:${recordType}:${fingerprint}`
}

export function saveMapping(
  recordType: CsvRecordType,
  columns: string[],
  mapping: SavedMapping
): void {
  if (typeof window === "undefined") return
  try {
    const key = storageKey(recordType, fingerprintColumns(columns))
    window.localStorage.setItem(key, JSON.stringify(mapping))
  } catch {
    // Private mode, or the quota is full. Remembering is a nicety.
  }
}

/**
 * The last confirmed mapping for this file shape, or null.
 *
 * Targets pointing at a column the file no longer contains are dropped: the
 * saved mapping may predate a change to the export.
 */
export function loadMapping(
  recordType: CsvRecordType,
  columns: string[]
): SavedMapping | null {
  if (typeof window === "undefined") return null
  try {
    const raw = window.localStorage.getItem(storageKey(recordType, fingerprintColumns(columns)))
    if (!raw) return null

    const parsed: unknown = JSON.parse(raw)
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) return null

    const present = new Set(columns)
    const mapping: SavedMapping = {}
    for (const [target, column] of Object.entries(parsed as Record<string, unknown>)) {
      if (typeof column === "string" && present.has(column)) mapping[target] = column
    }
    return Object.keys(mapping).length > 0 ? mapping : null
  } catch {
    return null
  }
}

export function clearMapping(recordType: CsvRecordType, columns: string[]): void {
  if (typeof window === "undefined") return
  try {
    window.localStorage.removeItem(storageKey(recordType, fingerprintColumns(columns)))
  } catch {
    // ignore
  }
}
