import { API_PROXY_PREFIX } from "@/lib/api/config";
import { getClientAccessToken } from "@/lib/auth/userProfile";
import { getNewAccessToken } from "@/services/authServices";

export interface CompleteOnboardingPayload {
  sellsDescription?: string;
}

export interface CompleteOnboardingResponse {
  onboarding_status: string;
  skipped_steps: string[];
  sells_description: string | null;
}

function authHeaders(): HeadersInit {
  const token = getClientAccessToken();
  return token ? { Authorization: `Bearer ${token}` } : {};
}

async function doFetch(path: string, options?: RequestInit): Promise<Response> {
  return fetch(`${API_PROXY_PREFIX}${path}`, {
    credentials: "include",
    headers: {
      "Content-Type": "application/json",
      ...authHeaders(),
      ...(options?.headers ?? {}),
    },
    ...options,
  });
}

async function apiFetch<T>(path: string, options?: RequestInit): Promise<T> {
  let res = await doFetch(path, options);
  if (res.status === 401) {
    try {
      const newToken = await getNewAccessToken();
      if (newToken) {
        document.cookie = `accessToken=${encodeURIComponent(newToken)}; path=/; SameSite=Lax`;
        res = await doFetch(path, options);
      }
    } catch {
      // fall through to error below
    }
  }
  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new Error(body?.detail?.message ?? body?.detail ?? "Request failed");
  }
  const text = await res.text();
  return text ? (JSON.parse(text) as T) : ({} as T);
}

/**
 * POST /onboarding/complete
 *
 * Completes onboarding AND persists sells_description on the active workspace.
 * This is NOT under the /auth prefix — it uses the standard API_PROXY_PREFIX.
 */
export async function completeOnboarding(
  payload: CompleteOnboardingPayload
): Promise<CompleteOnboardingResponse> {
  return apiFetch<CompleteOnboardingResponse>("/onboarding/complete", {
    method: "POST",
    body: JSON.stringify({
      sells_description: payload.sellsDescription ?? null,
    }),
  });
}
