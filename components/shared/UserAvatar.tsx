"use client";

import Image from "next/image";
import { useCallback, useState } from "react";

import { getAvatarInitials } from "@/lib/auth/avatar";
import { useCachedProfileSnapshot } from "@/lib/auth/useCachedProfile";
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
  const cached = useCachedProfileSnapshot(useCachedProfile);
  const [failedSrc, setFailedSrc] = useState<string | null>(null);

  const handleImageError = useCallback(() => {
    if (src) setFailedSrc(src);
  }, [src]);

  const displayName = name ?? cached.name;
  const displayEmail = email ?? cached.email;
  const initials = getAvatarInitials(displayName, displayEmail);
  const imageSrc = src?.trim() ?? "";
  const showImage = Boolean(imageSrc) && failedSrc !== imageSrc;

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

  if (showImage && imageSrc) {
    return (
      <div className={rootClass}>
        <Image
          src={imageSrc}
          alt={alt}
          fill
          className="object-cover"
          onError={handleImageError}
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
