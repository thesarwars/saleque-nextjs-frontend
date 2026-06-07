import { API_PROXY_PREFIX } from "@/lib/api/config";
import type {
  AcceptInviteResponse,
  InviteCreatePayload,
  InvitePreview,
  MemberListResponse,
  OrgWithWorkspaces,
  SwitchWorkspaceResponse,
  WorkspaceItem,
} from "@/lib/workspace/types";
import { getClientAccessToken } from "@/lib/auth/userProfile";

function authHeaders(): HeadersInit {
  const token = getClientAccessToken();
  return token ? { Authorization: `Bearer ${token}` } : {};
}

async function apiFetch<T>(
  path: string,
  options?: RequestInit
): Promise<T> {
  const res = await fetch(`${API_PROXY_PREFIX}${path}`, {
    credentials: "include",
    headers: {
      "Content-Type": "application/json",
      ...authHeaders(),
      ...(options?.headers ?? {}),
    },
    ...options,
  });

  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    const msg = body?.detail?.message ?? body?.detail ?? "Request failed";
    throw new Error(msg);
  }

  const text = await res.text();
  return text ? (JSON.parse(text) as T) : ({} as T);
}

// ── Organizations ─────────────────────────────────────────────────────────────

export async function listOrganizations(): Promise<OrgWithWorkspaces[]> {
  return apiFetch("/organizations");
}

// ── Workspaces ────────────────────────────────────────────────────────────────

export async function listWorkspaces(): Promise<WorkspaceItem[]> {
  return apiFetch("/workspaces");
}

export async function createWorkspace(payload: {
  name: string;
  timezone?: string;
  currency?: string;
  locale?: string;
  date_format?: string;
}): Promise<WorkspaceItem> {
  return apiFetch("/workspaces", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export async function updateWorkspace(
  workspaceId: string,
  payload: Partial<{
    name: string;
    timezone: string;
    currency: string;
    locale: string;
    date_format: string;
  }>
): Promise<WorkspaceItem> {
  return apiFetch(`/workspaces/${workspaceId}`, {
    method: "PATCH",
    body: JSON.stringify(payload),
  });
}

export async function switchWorkspace(
  workspaceId: string
): Promise<SwitchWorkspaceResponse> {
  return apiFetch("/workspaces/switch", {
    method: "POST",
    body: JSON.stringify({ workspace_id: workspaceId }),
  });
}

// ── Members ───────────────────────────────────────────────────────────────────

export async function listMembers(
  workspaceId: string
): Promise<MemberListResponse> {
  return apiFetch(`/workspaces/${workspaceId}/members`);
}

export async function inviteMember(
  workspaceId: string,
  payload: InviteCreatePayload
): Promise<void> {
  await apiFetch(`/workspaces/${workspaceId}/members/invite`, {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export async function changeMemberRole(
  workspaceId: string,
  membershipId: string,
  roleId: string
): Promise<void> {
  await apiFetch(`/workspaces/${workspaceId}/members/${membershipId}`, {
    method: "PATCH",
    body: JSON.stringify({ role_id: roleId }),
  });
}

export async function removeMember(
  workspaceId: string,
  membershipId: string
): Promise<void> {
  await apiFetch(`/workspaces/${workspaceId}/members/${membershipId}`, {
    method: "DELETE",
  });
}

export async function resendInvite(
  workspaceId: string,
  inviteId: string
): Promise<void> {
  await apiFetch(
    `/workspaces/${workspaceId}/members/invites/${inviteId}/resend`,
    { method: "POST" }
  );
}

export async function revokeInvite(
  workspaceId: string,
  inviteId: string
): Promise<void> {
  await apiFetch(
    `/workspaces/${workspaceId}/members/invites/${inviteId}`,
    { method: "DELETE" }
  );
}

// ── Invites (unauthenticated preview + accept) ────────────────────────────────

export async function getInvitePreview(token: string): Promise<InvitePreview> {
  const res = await fetch(`${API_PROXY_PREFIX}/invites/${token}`, {
    credentials: "include",
  });
  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new Error(body?.detail?.message ?? "Invite not found or expired");
  }
  return res.json();
}

export async function acceptInvite(
  token: string
): Promise<AcceptInviteResponse> {
  return apiFetch(`/invites/${token}/accept`, { method: "POST" });
}
