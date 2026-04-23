"use client";
import { getLibraryIcon } from "@/components/shared/icons/libraryIcons";
import { useMemo } from "react";


export const useGetLibraryIcon = (iconName?: string | null) => {
  return useMemo(() => {
    if (!iconName) return null;
    return getLibraryIcon(iconName);
  }, [iconName]);
};