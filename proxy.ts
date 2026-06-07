import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";

// Pages only guests should see — redirect to dashboard if already logged in
const GUEST_ONLY_PREFIXES = [
  "/login",
  "/signup",
  "/forgot-password",
  "/reset-password",
];

// Public pages accessible regardless of auth state
const PUBLIC_PREFIXES = [
  "/verify-email",
  "/oauth/google/callback",
  "/accept-invite",
];

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  if (
    pathname.startsWith("/api/") ||
    pathname.startsWith("/_next/") ||
    pathname.startsWith("/assets/") ||
    pathname === "/favicon.ico"
  ) {
    return NextResponse.next();
  }

  const accessToken = request.cookies.get("accessToken")?.value;
  const isGuestOnly = GUEST_ONLY_PREFIXES.some((p) => pathname.startsWith(p));
  const isPublic = PUBLIC_PREFIXES.some((p) => pathname.startsWith(p));

  // Authenticated user on a guest-only page → dashboard
  if (accessToken && isGuestOnly) {
    return NextResponse.redirect(new URL("/", request.url));
  }

  // Guest-only or fully public pages → always allow through
  if (isGuestOnly || isPublic) {
    return NextResponse.next();
  }

  // Protected page, no token → login
  if (!accessToken) {
    const loginUrl = new URL("/login", request.url);
    loginUrl.searchParams.set("next", pathname);
    return NextResponse.redirect(loginUrl);
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)"],
};
