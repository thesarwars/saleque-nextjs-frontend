import type {
  Action,
  Activity,
  Email,
  Insight,
  Media,
  Note,
} from "@/components/shared/CommonPageDetailsComponent/types";
import type { TagApiResponse } from "@/lib/tag/types";

export type LeadStatus = "Qualified" | "Hot" | "Warm" | "Natural" | "Cold";

// Shape returned by the API (snake_case)
export interface LeadApiResponse {
  id: string;
  organization_id: string;
  workspace_id: string;
  owner_user_id: string;
  first_name: string;
  last_name: string;
  full_name: string;
  company_name: string | null;
  title: string | null;
  email: string | null;
  phone: string | null;
  linkedin_url: string | null;
  status: LeadStatus;
  source: string | null;
  deal_potential_cents: number | null;
  currency: string;
  notes: string | null;
  next_action: string | null;
  image_url: string | null;
  last_activity_at: string | null;
  account_id: string | null;
  tags: TagApiResponse[];
  created_at: string;
  updated_at: string;
}

export interface LeadListResponse {
  items: LeadApiResponse[];
  next_cursor: string | null;
  total: number;
}

// Shape used by UI components (camelCase — backwards-compatible with LeadsDemoData)
export interface Lead {
  id: string;
  name: string;
  firstName: string;
  lastName: string;
  title: string;
  company: string;
  email: string;
  phone: string;
  status: LeadStatus;
  source: string;
  dealPotential: number;
  currency: string;
  lastUpdate: string;
  image: string;
  nextAction: string;
  linkedInUrl: string;
  notesText: string;
  accountId: string | null;
  tags: string[];
  // detail-page fields (empty until EPIC-08 / EPIC-12)
  activityTimeline: Activity[];
  aiSuggestedActions: Action[];
  aiInsights: Insight[];
  engagementMetrics: { id: string; label: string; value: number; color: string }[];
  emails: Email[];
  media: Media[];
  notes: Note[];
  // raw metadata
  owner_user_id: string;
  workspace_id: string;
  organization_id: string;
  created_at: string;
  updated_at: string;
}

export function toLeadUI(r: LeadApiResponse): Lead {
  const ts = r.last_activity_at ?? r.updated_at;
  const lastUpdate = ts
    ? new Date(ts).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })
    : "";
  return {
    id: r.id,
    name: r.full_name,
    firstName: r.first_name ?? "",
    lastName: r.last_name ?? "",
    title: r.title ?? "",
    company: r.company_name ?? "",
    email: r.email ?? "",
    phone: r.phone ?? "",
    status: r.status,
    source: r.source ?? "",
    dealPotential: r.deal_potential_cents != null ? r.deal_potential_cents / 100 : 0,
    currency: r.currency,
    lastUpdate,
    image: r.image_url ?? "/assets/avatar.jpeg",
    nextAction: r.next_action ?? "",
    linkedInUrl: r.linkedin_url ?? "#",
    notesText: r.notes ?? "",
    accountId: r.account_id ?? null,
    tags: r.tags?.map((t) => t.name) ?? [],
    activityTimeline: [],
    aiSuggestedActions: [],
    aiInsights: [],
    engagementMetrics: [],
    emails: [],
    media: [],
    notes: [],
    owner_user_id: r.owner_user_id,
    workspace_id: r.workspace_id,
    organization_id: r.organization_id,
    created_at: r.created_at,
    updated_at: r.updated_at,
  };
}

export interface LeadCreatePayload {
  first_name: string;
  last_name: string;
  company_name?: string;
  title?: string;
  email?: string;
  phone?: string;
  linkedin_url?: string;
  status?: LeadStatus;
  source?: string;
  deal_potential_cents?: number;
  currency?: string;
  notes?: string;
  next_action?: string;
  image_url?: string;
  account_id?: string;
  /** {custom_field_id: value} map — required fields are enforced by the backend on create. */
  custom_fields?: Record<string, unknown>;
}

export interface LeadUpdatePayload {
  first_name?: string;
  last_name?: string;
  company_name?: string;
  title?: string;
  email?: string;
  phone?: string;
  linkedin_url?: string;
  status?: LeadStatus;
  source?: string;
  deal_potential_cents?: number;
  currency?: string;
  notes?: string;
  next_action?: string;
  image_url?: string;
  owner_user_id?: string;
  account_id?: string | null;
}
