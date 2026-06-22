import type { SearchResultKind } from "./types";

/**
 * Returns the canonical detail href for a search result.
 *
 * Route map (matches app/(secure)/ directory):
 *   lead     → /lead/[recordId]
 *   account  → /account/[recordId]
 *   deal     → /deal/[recordId]
 *   task     → /task/[recordId]
 *   activity → /calendar  (no standalone activity detail page exists)
 */
export function searchResultHref(kind: SearchResultKind, recordId: string): string {
  switch (kind) {
    case "lead":     return `/lead/${recordId}`;
    case "account":  return `/account/${recordId}`;
    case "deal":     return `/deal/${recordId}`;
    case "task":     return `/task/${recordId}`;
    case "activity": return `/calendar`;
    default:         return "/";
  }
}
