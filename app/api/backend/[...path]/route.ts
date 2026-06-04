import { NextRequest, NextResponse } from "next/server";

import {
  rewriteRequestCookieHeader,
  rewriteSetCookieHeader,
} from "@/lib/api/proxyCookies";

const BACKEND_BASE =
  process.env.BACKEND_INTERNAL_URL ?? "http://127.0.0.1:8000/api/internal";

async function proxy(request: NextRequest, pathSegments: string[]) {
  const target = new URL(`${BACKEND_BASE}/${pathSegments.join("/")}`);
  target.search = request.nextUrl.search;

  const headers = new Headers(request.headers);
  headers.delete("host");
  headers.delete("connection");
  headers.delete("content-length");

  const cookieHeader = rewriteRequestCookieHeader(request.headers.get("cookie"));
  if (cookieHeader) {
    headers.set("cookie", cookieHeader);
  } else {
    headers.delete("cookie");
  }

  const hasBody = !["GET", "HEAD"].includes(request.method);
  const body = hasBody ? await request.arrayBuffer() : undefined;

  const backendRes = await fetch(target, {
    method: request.method,
    headers,
    body,
    redirect: "manual",
  });

  const responseHeaders = new Headers();
  backendRes.headers.forEach((value, key) => {
    if (key.toLowerCase() === "set-cookie") return;
    responseHeaders.set(key, value);
  });

  const setCookies =
    typeof backendRes.headers.getSetCookie === "function"
      ? backendRes.headers.getSetCookie()
      : [];

  const legacyCookie = backendRes.headers.get("set-cookie");
  if (legacyCookie && setCookies.length === 0) {
    setCookies.push(legacyCookie);
  }

  const nextRes = new NextResponse(backendRes.body, {
    status: backendRes.status,
    statusText: backendRes.statusText,
    headers: responseHeaders,
  });

  for (const header of setCookies) {
    const rewritten = rewriteSetCookieHeader(header);
    if (rewritten) {
      nextRes.headers.append("Set-Cookie", rewritten);
    } else {
      nextRes.headers.append("Set-Cookie", header);
    }
  }

  return nextRes;
}

type RouteContext = { params: Promise<{ path: string[] }> };

async function handle(request: NextRequest, context: RouteContext) {
  const { path } = await context.params;
  return proxy(request, path);
}

export const GET = handle;
export const POST = handle;
export const PUT = handle;
export const PATCH = handle;
export const DELETE = handle;
