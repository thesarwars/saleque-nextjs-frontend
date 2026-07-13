export interface AccountTagApi {
  id: string;
  name: string;
  color?: string | null;
}

export interface AccountApiResponse {
  id: string;
  organization_id: string;
  workspace_id: string;
  owner_user_id: string;
  manager_user_id: string | null;
  name: string;
  region: string | null;
  industry: string | null;
  segment: string | null;
  status: string;
  size_employees: number | null;
  revenue_cents: number | null;
  email: string | null;
  phone: string | null;
  website: string | null;
  address: string | null;
  image_url: string | null;
  last_activity_at: string | null;
  created_at: string;
  updated_at: string;
  tags: AccountTagApi[];
  contacts_count: number;
  open_deals: number;
  pipeline_value_cents: number;
}

export interface AccountListResponse {
  items: AccountApiResponse[];
  next_cursor: string | null;
  total: number;
}

export interface Account {
  id: string;
  name: string;
  region: string | null;
  industry: string | null;
  segment: string | null;
  status: string;
  sizeEmployees: number | null;
  revenueCents: number | null;
  email: string | null;
  phone: string | null;
  website: string | null;
  address: string | null;
  image: string | null;
  lastActivityAt: string | null;
  lastUpdate: string;
  tags: string[];
  contactsCount: number;
  openDeals: number;
  pipelineValue: number;
  owner_user_id: string;
  manager_user_id: string | null;
  workspace_id: string;
  organization_id: string;
  created_at: string;
  updated_at: string;
}

export function toAccountUI(r: AccountApiResponse): Account {
  const ts = r.last_activity_at ?? r.updated_at;
  const lastUpdate = ts
    ? new Date(ts).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })
    : "";
  return {
    id: r.id,
    name: r.name,
    region: r.region,
    industry: r.industry,
    segment: r.segment,
    status: r.status,
    sizeEmployees: r.size_employees,
    revenueCents: r.revenue_cents,
    email: r.email,
    phone: r.phone,
    website: r.website,
    address: r.address,
    image: r.image_url,
    lastActivityAt: r.last_activity_at,
    lastUpdate,
    tags: r.tags?.map((t) => t.name) ?? [],
    contactsCount: r.contacts_count ?? 0,
    openDeals: r.open_deals ?? 0,
    pipelineValue: r.pipeline_value_cents != null ? r.pipeline_value_cents / 100 : 0,
    owner_user_id: r.owner_user_id,
    manager_user_id: r.manager_user_id,
    workspace_id: r.workspace_id,
    organization_id: r.organization_id,
    created_at: r.created_at,
    updated_at: r.updated_at,
  };
}

export interface AccountCreatePayload {
  name: string;
  region?: string;
  industry?: string;
  segment?: string;
  status?: string;
  size_employees?: number;
  revenue_cents?: number;
  email?: string;
  phone?: string;
  website?: string;
  address?: string;
  image_url?: string;
  manager_user_id?: string;
  /** {custom_field_id: value} map — required fields are enforced by the backend on create. */
  custom_fields?: Record<string, unknown>;
}

export interface AccountUpdatePayload {
  name?: string;
  region?: string;
  industry?: string;
  segment?: string;
  status?: string;
  size_employees?: number;
  revenue_cents?: number;
  email?: string;
  phone?: string;
  website?: string;
  address?: string;
  image_url?: string;
  manager_user_id?: string;
  owner_user_id?: string;
}

export interface BulkResult {
  results: { id: string; ok: boolean; error?: string | null }[];
  succeeded: number;
  failed: number;
}
