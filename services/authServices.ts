"use server";

import { cookies } from "next/headers";

import { backendAuthPath } from "@/lib/api/config";
import { CLIENT_REFRESH_COOKIE } from "@/lib/api/proxyCookies";

function getServerAppOrigin(): string {
  return process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000";
}

export const setTokenInCookies = async (accessToken: string) => {
  const cookieStore = await cookies();
  cookieStore.set("accessToken", accessToken, {
    httpOnly: false,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
  });
};

export const getAccessTokenFromCookies = async () => {
  const cookieStore = await cookies();
  return cookieStore.get("accessToken")?.value;
};

export const removeTokenFromCookies = async () => {
  const cookieStore = await cookies();
  cookieStore.delete("accessToken");
  cookieStore.set(CLIENT_REFRESH_COOKIE, "", {
    httpOnly: true,
    path: "/api/backend",
    maxAge: 0,
  });
  cookieStore.delete("onboarding_finished");
};

export const logout = async () => {
  const cookieStore = await cookies();
  const accessToken = cookieStore.get("accessToken")?.value;
  const refreshToken = cookieStore.get(CLIENT_REFRESH_COOKIE)?.value;

  if (accessToken) {
    try {
      const headers: Record<string, string> = {
        Authorization: `Bearer ${accessToken}`,
      };
      if (refreshToken) {
        headers.Cookie = `${CLIENT_REFRESH_COOKIE}=${refreshToken}`;
      }
      await fetch(`${getServerAppOrigin()}${backendAuthPath("/logout")}`, {
        method: "POST",
        headers,
      });
    } catch {
      // Still clear local session if backend is unreachable.
    }
  }

  await removeTokenFromCookies();
};

export const getNewAccessToken = async (): Promise<string | null> => {
  try {
    const cookieStore = await cookies();
    const refreshToken = cookieStore.get(CLIENT_REFRESH_COOKIE)?.value;

    if (!refreshToken) {
      return null;
    }

    const res = await fetch(`${getServerAppOrigin()}${backendAuthPath("/refresh")}`, {
      method: "POST",
      headers: { Cookie: `${CLIENT_REFRESH_COOKIE}=${refreshToken}` },
      cache: "no-store",
    });

    if (!res.ok) {
      await removeTokenFromCookies();
      return null;
    }

    const setCookies =
      typeof res.headers.getSetCookie === "function" ? res.headers.getSetCookie() : [];
    for (const header of setCookies) {
      const match = header.match(/refreshToken=([^;]+)/);
      if (!match) continue;
      const value = match[1];
      if (!value) continue;
      cookieStore.set(CLIENT_REFRESH_COOKIE, value, {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "lax",
        path: "/api/backend",
      });
    }

    const data = (await res.json()) as { access_token: string };
    if (!data.access_token) {
      await removeTokenFromCookies();
      return null;
    }

    await setTokenInCookies(data.access_token);
    return data.access_token;
  } catch {
    await removeTokenFromCookies();
    return null;
  }
};
