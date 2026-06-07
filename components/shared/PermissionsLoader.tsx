"use client";

import { useEffect } from "react";
import { fetchMyPermissions } from "@/lib/permissions/api";
import { setPermissions, clearPermissions } from "@/lib/permissions/store";

export function PermissionsLoader() {
  const load = async () => {
    try {
      const perms = await fetchMyPermissions();
      setPermissions(perms);
    } catch {
      clearPermissions();
    }
  };

  useEffect(() => {
    load();

    const handleSwitch = () => load();
    window.addEventListener("workspace-switched", handleSwitch);
    return () => window.removeEventListener("workspace-switched", handleSwitch);
  }, []);

  return null;
}
