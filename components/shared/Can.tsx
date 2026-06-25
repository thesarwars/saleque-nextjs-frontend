"use client";

import type { ReactNode } from "react";
import { usePermission } from "@/lib/permissions/usePermission";

interface CanProps {
  perm: string;
  children: ReactNode;
  fallback?: ReactNode;
}

export function Can({ perm, children, fallback = null }: CanProps) {
  const allowed = usePermission(perm);
  // null = still loading — render children optimistically so UI doesn't flash away
  return allowed !== false ? <>{children}</> : <>{fallback}</>;
}
