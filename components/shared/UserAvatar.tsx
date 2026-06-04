"use client";

import Image from "next/image";
import { useCallback, useEffect, useState } from "react";

import { getAvatarInitials } from "@/lib/auth/avatar";
import { getUserProfile, PROFILE_UPDATED_EVENT } from "@/lib/auth/userProfile";
import { cn } from "@/lib/utils";

const sizeStyles = {
  sm: { box: "size-8", text: "text-xs" },
  md: { box: "size-10", text: "text-sm" },
  lg: { box: "size-12", text: "text-base" },
} as const;

export type UserAvatarProps = {
  src?: string | null;
  name?: string | null;
  email?: string | null;
  /** When true, fill missing name/email from cached session profile. */
  useCachedProfile?: boolean;
  size?: keyof typeof sizeStyles;
  /** Fill the parent (parent must be square, e.g. size-10). */
  fillContainer?: boolean;
  shape?: "circle" | "rounded";
  className?: string;
  alt?: string;
};

export function UserAvatar({
  src,
  name,
  email,
  useCachedProfile = false,
  size = "md",
  fillContainer = false,
  shape = "circle",
  className,
  alt = "Profile",
}: UserAvatarProps) {
  const [imageFailed, setImageFailed] = useState(false);
  const [cachedName, setCachedName] = useState<string | null>(null);
  const [cachedEmail, setCachedEmail] = useState<string | null>(null);

  const syncCachedProfile = useCallback(() => {
    if (!useCachedProfile) return;
    const profile = getUserProfile();
    setCachedName(profile?.full_name ?? null);
    setCachedEmail(profile?.email ?? null);
  }, [useCachedProfile]);

  useEffect(() => {
    syncCachedProfile();
    if (!useCachedProfile) return;

    const onUpdate = () => syncCachedProfile();
    window.addEventListener(PROFILE_UPDATED_EVENT, onUpdate);
    return () => window.removeEventListener(PROFILE_UPDATED_EVENT, onUpdate);
  }, [useCachedProfile, syncCachedProfile]);

  useEffect(() => {
    setImageFailed(false);
  }, [src]);

  const displayName = name ?? cachedName;
  const displayEmail = email ?? cachedEmail;
  const initials = getAvatarInitials(displayName, displayEmail);
  const showImage = Boolean(src?.trim()) && !imageFailed;

  const { box, text } = sizeStyles[size];
  const shapeClass = shape === "circle" ? "rounded-full" : "rounded-xl";
  const dimensionClass = fillContainer
    ? "size-full min-w-0 min-h-0"
    : box;

  const rootClass = cn(
    "relative shrink-0 overflow-hidden aspect-square",
    dimensionClass,
    shapeClass,
    className
  );

  if (showImage && src) {
    return (
      <div className={rootClass}>
        <Image
          src={src}
          alt={alt}
          fill
          className="object-cover"
          onError={() => setImageFailed(true)}
        />
      </div>
    );
  }

  return (
    <div
      className={cn(
        rootClass,
        "flex items-center justify-center font-bold leading-none text-white",
        "bg-gradient-to-br from-[#FF5E15] via-[#F42AA4] to-[#576BFF]",
        text
      )}
      aria-label={alt}
    >
      {initials}
    </div>
  );
}
