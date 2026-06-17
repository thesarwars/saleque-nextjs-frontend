export type WorkspaceItem = {
  id: string;
  organization_id: string;
  name: string;
  slug: string;
  is_default: boolean;
  timezone: string;
  currency: string;
  locale: string;
  date_format: string;
};

export type OrgWithWorkspaces = {
  id: string;
  name: string;
  slug: string;
  workspaces: WorkspaceItem[];
};

export type SwitchWorkspaceResponse = {
  access_token: string;
  workspace: WorkspaceItem;
};

export type MemberItem = {
  kind: "member";
  membership_id: string;
  user_id: string;
  email: string;
  full_name: string;
  role_id: string;
  role_name: string;
  status: string;
  joined_at: string;
};

export type PendingInviteItem = {
  kind: "invite";
  invite_id: string;
  email: string;
  role_id: string;
  role_name: string;
  expires_at: string;
  created_at: string;
};

export type MemberListResponse = {
  members: MemberItem[];
  invites: PendingInviteItem[];
};

export type InviteCreatePayload = {
  email: string;
  role_id: string;
  workspace_id?: string;
};

export type InvitePreview = {
  id: string;
  email: string;
  org_name: string;
  workspace_name: string | null;
  inviter_name: string;
  role_name: string;
  expires_at: string;
};

export type AcceptInviteResponse = {
  access_token: string;
  organization_id: string;
  workspace_id: string;
};

export type RoleItem = {
  id: string;
  name: string;
  display_name: string;
  description?: string;
};

export type ForwardingAddressResponse = {
  forwarding_address: string;
  workspace_id: string;
};
