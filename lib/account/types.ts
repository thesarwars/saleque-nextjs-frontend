export interface AccountApiResponse {
  id: string;
  organization_id: string;
  workspace_id: string;
  owner_user_id: string;
  name: string;
  industry: string | null;
  segment: string | null;
  status: string;
  size_employees: number | null;
  revenue_cents: number | null;
  currency: string;
  email: string | null;
  phone: string | null;
  website: string | null;
  image_url: string | null;
  last_activity_at: string | null;
  created_at: string;
  updated_at: string;
}

export interface AccountListResponse {
  items: AccountApiResponse[];
  next_cursor: string | null;
  total: number;
}

export interface Account {
  id: string;
  name: string;
  industry: string | null;
  segment: string | null;
  status: string;
  sizeEmployees: number | null;
  revenueCents: number | null;
  currency: string;
  email: string | null;
  phone: string | null;
  website: string | null;
  image: string | null;
  lastActivityAt: string | null;
  owner_user_id: string;
  workspace_id: string;
  organization_id: string;
  created_at: string;
  updated_at: string;
}

export function toAccountUI(r: AccountApiResponse): Account {
  return {
    id: r.id,
    name: r.name,
    industry: r.industry,
    segment: r.segment,
    status: r.status,
    sizeEmployees: r.size_employees,
    revenueCents: r.revenue_cents,
    currency: r.currency,
    email: r.email,
    phone: r.phone,
    website: r.website,
    image: r.image_url,
    lastActivityAt: r.last_activity_at,
    owner_user_id: r.owner_user_id,
    workspace_id: r.workspace_id,
    organization_id: r.organization_id,
    created_at: r.created_at,
    updated_at: r.updated_at,
  };
}

export interface AccountCreatePayload {
  name: string;
  industry?: string;
  segment?: string;
  status?: string;
  size_employees?: number;
  revenue_cents?: number;
  currency?: string;
  email?: string;
  phone?: string;
  website?: string;
  image_url?: string;
}

export interface AccountUpdatePayload {
  name?: string;
  industry?: string;
  segment?: string;
  status?: string;
  size_employees?: number;
  revenue_cents?: number;
  currency?: string;
  email?: string;
  phone?: string;
  website?: string;
  image_url?: string;
  owner_user_id?: string;
}
