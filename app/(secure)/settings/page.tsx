"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";

/**
 * Settings index.
 * - Mobile (< lg): the layout shows only the SettingsSidebar menu, so this
 *   route's content stays hidden — the menu acts as the landing screen.
 * - Desktop (lg+): there's no "menu-only" view, so redirect to the first
 *   real settings page.
 */
export default function SettingsIndexPage() {
  const router = useRouter();

  useEffect(() => {
    const desktop = window.matchMedia("(min-width: 1024px)");

    const redirectIfDesktop = () => {
      if (desktop.matches) router.replace("/settings/profile");
    };

    redirectIfDesktop();
    desktop.addEventListener("change", redirectIfDesktop);
    return () => desktop.removeEventListener("change", redirectIfDesktop);
  }, [router]);

  return null;
}
