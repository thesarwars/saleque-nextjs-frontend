/** Refresh cookie names: backend vs Next.js BFF proxy. */

export const BACKEND_REFRESH_COOKIE = "__Host-refresh";
export const CLIENT_REFRESH_COOKIE = "refreshToken";
export const REFRESH_COOKIE_PATH = "/api/backend";

export function parseCookieHeader(header: string): Record<string, string> {
  const out: Record<string, string> = {};
  for (const part of header.split(";")) {
    const trimmed = part.trim();
    if (!trimmed) continue;
    const eq = trimmed.indexOf("=");
    if (eq === -1) continue;
    const key = trimmed.slice(0, eq);
    const value = trimmed.slice(eq + 1);
    out[key] = decodeURIComponent(value);
  }
  return out;
}

export function rewriteRequestCookieHeader(header: string | null): string | undefined {
  if (!header) return undefined;
  const parsed = parseCookieHeader(header);
  const refresh = parsed[CLIENT_REFRESH_COOKIE];
  if (!refresh) return header;

  const pairs = Object.entries(parsed)
    .filter(([key]) => key !== CLIENT_REFRESH_COOKIE)
    .map(([key, value]) => `${key}=${encodeURIComponent(value)}`);

  pairs.push(`${BACKEND_REFRESH_COOKIE}=${refresh}`);
  return pairs.join("; ");
}

function clientRefreshCookieParts(value: string, maxAge?: number): string[] {
  const parts = [
    `${CLIENT_REFRESH_COOKIE}=${value}`,
    `Path=${REFRESH_COOKIE_PATH}`,
    "HttpOnly",
    "SameSite=Lax",
  ];
  if (process.env.NODE_ENV === "production") {
    parts.push("Secure");
  }
  if (maxAge !== undefined) {
    parts.push(`Max-Age=${maxAge}`);
  }
  return parts;
}

export function buildClientRefreshSetCookie(value: string, maxAge?: number): string {
  return clientRefreshCookieParts(value, maxAge).join("; ");
}

export function buildClearClientRefreshCookie(): string {
  return clientRefreshCookieParts("", 0).join("; ");
}

/** Map backend Set-Cookie to a browser cookie on the Next.js origin. */
export function rewriteSetCookieHeader(setCookie: string): string | null {
  if (!setCookie.includes(BACKEND_REFRESH_COOKIE)) {
    return null;
  }

  const valueMatch = setCookie.match(/__Host-refresh=([^;]+)/);
  if (!valueMatch) return null;

  const value = valueMatch[1];
  if (/Max-Age=0/i.test(setCookie) || value === '""' || value === "") {
    return buildClearClientRefreshCookie();
  }

  const maxAgeMatch = setCookie.match(/Max-Age=(\d+)/i);
  const maxAge = maxAgeMatch ? Number.parseInt(maxAgeMatch[1], 10) : undefined;
  return buildClientRefreshSetCookie(value, maxAge);
}
