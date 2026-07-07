import { backendAuthPath } from "@/lib/api/config";
import type {
  ApiErrorBody,
  LoginResponse,
  OAuthStartResponse,
  RefreshResponse,
  SessionsResponse,
  SignupResponse,
  UserProfile,
  VerifyEmailResponse,
} from "@/lib/auth/types";

export class AuthApiError extends Error {
  code: string;
  status: number;

  constructor(code: string, message: string, status: number) {
    super(message);
    this.code = code;
    this.status = status;
  }
}

async function parseJson<T>(res: Response): Promise<T> {
  const text = await res.text();
  if (!text) return {} as T;
  return JSON.parse(text) as T;
}

async function authFetch<T>(
  path: string,
  init: RequestInit & { skipAuth?: boolean } = {}
): Promise<T> {
  const { skipAuth: _skip, ...rest } = init;
  const res = await fetch(backendAuthPath(path), {
    ...rest,
    credentials: "include",
    headers: {
      "Content-Type": "application/json",
      ...rest.headers,
    },
  });

  if (res.status === 204) {
    return undefined as T;
  }

  const data = await parseJson<T | ApiErrorBody>(res);
  if (!res.ok) {
    const err = data as ApiErrorBody;
    throw new AuthApiError(
      err.error?.code ?? "E_UNKNOWN",
      err.error?.message ?? res.statusText,
      res.status
    );
  }
  return data as T;
}

function authFetchWithBearer<T>(path: string, accessToken: string, init?: RequestInit): Promise<T> {
  return authFetch<T>(path, {
    ...init,
    headers: {
      ...init?.headers,
      Authorization: `Bearer ${accessToken}`,
    },
  });
}

export function login(email: string, password: string) {
  return authFetch<LoginResponse>("/login", {
    method: "POST",
    body: JSON.stringify({ email, password }),
  });
}

export function signup(payload: {
  email: string;
  password: string;
  first_name: string;
  middle_name?: string | null;
  last_name: string;
  phone?: string | null;
}) {
  return authFetch<SignupResponse>("/signup", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export function refreshTokens() {
  return authFetch<RefreshResponse>("/refresh", { method: "POST" });
}

export function logout(accessToken: string) {
  return authFetch<void>("/logout", {
    method: "POST",
    headers: { Authorization: `Bearer ${accessToken}` },
  });
}

export function forgotPassword(email: string) {
  return authFetch<{ message: string }>("/password/forgot", {
    method: "POST",
    body: JSON.stringify({ email }),
  });
}

export function resetPassword(token: string, new_password: string) {
  return authFetch<{ message: string }>("/password/reset", {
    method: "POST",
    body: JSON.stringify({ token, new_password }),
  });
}

export function verifyEmail(token: string) {
  return authFetch<VerifyEmailResponse>("/verify-email", {
    method: "POST",
    body: JSON.stringify({ token }),
  });
}

export function getMe(accessToken: string) {
  return authFetchWithBearer<UserProfile>("/me", accessToken, { method: "GET" });
}

export function resendVerification(email: string) {
  return authFetch<{ message: string }>("/verify-email/resend", {
    method: "POST",
    body: JSON.stringify({ email }),
  });
}

export type OnboardingStep = "workspace" | "team" | "personalization";

export function updateOnboarding(
  accessToken: string,
  status: "completed" | "skipped",
  skippedSteps: OnboardingStep[] = []
) {
  return authFetchWithBearer<{ onboarding_status: string; skipped_steps: string[] }>(
    "/me/onboarding",
    accessToken,
    {
      method: "POST",
      body: JSON.stringify({ status, skipped_steps: skippedSteps }),
    }
  );
}

export function deleteAccount(accessToken: string, password?: string) {
  return authFetchWithBearer<{ message: string }>("/me/delete", accessToken, {
    method: "POST",
    body: JSON.stringify({ password: password || null }),
  });
}

export function changePassword(accessToken: string, currentPassword: string, newPassword: string) {
  return authFetchWithBearer<{ message: string }>("/password/change", accessToken, {
    method: "POST",
    body: JSON.stringify({ current_password: currentPassword, new_password: newPassword }),
  });
}

export function oauthGoogleStart() {
  return authFetch<OAuthStartResponse>("/oauth/google/start", { method: "POST" });
}

export function listSessions(accessToken: string) {
  return authFetchWithBearer<SessionsResponse>("/sessions", accessToken, { method: "GET" });
}

export function signOutOtherSessions(accessToken: string) {
  return authFetchWithBearer<{ revoked_count: number }>(
    "/sessions/sign-out-others",
    accessToken,
    { method: "POST" }
  );
}
