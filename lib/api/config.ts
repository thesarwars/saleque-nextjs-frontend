/** Client-facing API prefix (Next.js BFF proxy → FastAPI `/api/internal`). */
export const API_PROXY_PREFIX = "/api/backend";

export function backendAuthPath(suffix: string): string {
  const path = suffix.startsWith("/") ? suffix : `/${suffix}`;
  return `${API_PROXY_PREFIX}/auth${path}`;
}

export function getAppOrigin(): string {
  if (process.env.NEXT_PUBLIC_APP_URL) {
    return process.env.NEXT_PUBLIC_APP_URL;
  }
  if (process.env.VERCEL_URL) {
    return `https://${process.env.VERCEL_URL}`;
  }
  return "http://localhost:3000";
}
