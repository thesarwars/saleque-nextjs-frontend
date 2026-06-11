export type ApiErrorBody = {
  error: { code: string; message: string };
};

export type UserProfile = {
  id: string;
  email: string;
  full_name: string;
  status: string;
  onboarding_status?: string;
};

export type LoginResponse = {
  access_token: string;
  user: { id: string; email: string; full_name: string; status: string; onboarding_status?: string };
  organization: { id: string; name: string; slug: string };
  workspace: { id: string; name: string; slug: string; organization_id: string };
  verification_required: boolean;
};

export type SignupResponse = {
  user_id: string;
  org_id: string;
  workspace_id: string;
  access_token: string;
  email_sent: boolean;
};

export type RefreshResponse = { access_token: string };

export type SessionItem = {
  id: string;
  ip_address: string | null;
  user_agent: string | null;
  created_at: string;
  expires_at: string;
  is_current: boolean;
};

export type SessionsResponse = { sessions: SessionItem[] };

export type OAuthStartResponse = { auth_url: string; state: string };

export type VerifyEmailResponse = {
  verified: boolean;
  already_verified: boolean;
  access_token: string;
  user: UserProfile;
};
