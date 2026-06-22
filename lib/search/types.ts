// ─── Search result kind union ─────────────────────────────────────────────────

export type SearchResultKind = "lead" | "account" | "deal" | "task" | "activity";

// ─── API response (snake_case — wire, mirrors SearchResultItem from backend) ──

export interface SearchResultItemApiResponse {
  id: string;
  record_id: string;
  record_kind: SearchResultKind;
  title: string;
  subtitle: string | null;
  body: string | null;
  owner_id: string | null;
  updated_at: string;
  score: number | null;
}

export interface SearchResultsApiResponse {
  leads: SearchResultItemApiResponse[];
  accounts: SearchResultItemApiResponse[];
  deals: SearchResultItemApiResponse[];
  tasks: SearchResultItemApiResponse[];
  activities: SearchResultItemApiResponse[];
}

// ─── UI types (camelCase) ─────────────────────────────────────────────────────

export interface SearchResultItem {
  id: string;
  recordId: string;
  recordKind: SearchResultKind;
  title: string;
  subtitle: string | null;
  body: string | null;
  ownerId: string | null;
  updatedAt: string;
  score: number | null;
}

export interface SearchResults {
  leads: SearchResultItem[];
  accounts: SearchResultItem[];
  deals: SearchResultItem[];
  tasks: SearchResultItem[];
  activities: SearchResultItem[];
}
