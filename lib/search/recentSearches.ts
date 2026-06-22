// ─── Recent search queries (localStorage-backed) ─────────────────────────────
// Stores the last 10 search queries, deduped, most-recent-first, capped at 10.

const STORAGE_KEY = "saleque_recent_searches";
const MAX_RECENT = 10;

function readFromStorage(): string[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter((item): item is string => typeof item === "string");
  } catch {
    return [];
  }
}

function writeToStorage(queries: string[]): void {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(queries));
  } catch {
    // Storage quota exceeded or other error — silently ignore.
  }
}

/**
 * Returns the last 10 recent search queries (most-recent-first, deduped).
 */
export function getRecentSearches(): string[] {
  return readFromStorage();
}

/**
 * Adds a query to recent searches.
 * - Deduped: if the same query already exists it is moved to the front.
 * - Capped at MAX_RECENT (10) entries.
 * - Empty / whitespace-only queries are ignored.
 */
export function addRecentSearch(q: string): void {
  const trimmed = q.trim();
  if (!trimmed) return;

  const existing = readFromStorage();
  // Remove any prior occurrence of the same query (case-sensitive).
  const deduped = existing.filter((s) => s !== trimmed);
  // Prepend the new entry and cap.
  const updated = [trimmed, ...deduped].slice(0, MAX_RECENT);
  writeToStorage(updated);
}

/**
 * Clears all recent searches.
 */
export function clearRecentSearches(): void {
  if (typeof window === "undefined") return;
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch {
    // Silently ignore.
  }
}
