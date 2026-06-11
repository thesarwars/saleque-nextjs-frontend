"use client";

import React from "react";
import Image from "next/image";
import { cn } from "@/lib/utils";
import { InitialsAvatar } from "@/components/shared/InitialsAvatar";

export interface DetailsHeaderStat {
  label: string;
  value: string | number;
}

export interface DetailsHeaderSocialLink {
  icon: React.ReactNode;
  href: string;
}

interface DetailsHeaderProps {
  title: string;
  subtitle?: React.ReactNode;
  avatar?: {
    src: string;
    alt: string;
  };
  initialsName?: string;
  status?: {
    label: string;
    className?: string;
  };
  stats?: DetailsHeaderStat[];
  socialLinks?: DetailsHeaderSocialLink[];
  actions?: React.ReactNode;
  className?: string;
}

const DetailsHeaderInner = ({
  title,
  subtitle,
  avatar,
  initialsName,
  status,
  stats,
  socialLinks,
  actions,
  className,
}: DetailsHeaderProps) => {
  return (
    <div className={cn(
      "flex flex-col md:flex-row items-start md:items-center justify-between py-6 px-8 bg-transparent border-b border-border/50 dark:border-white/10 gap-6",
      className
    )}>
      <div className="flex flex-col sm:flex-row sm:items-center gap-4 sm:gap-8 w-full md:w-auto min-w-0">
        {/* Profile Info */}
        <div className="flex items-center gap-4 min-w-0">
          {initialsName ? (
            <InitialsAvatar name={initialsName} className="w-14 h-14 rounded-xl text-xl" />
          ) : avatar ? (
            <div className="relative w-14 h-14 rounded-xl overflow-hidden border border-border/50 dark:border-white/10 shrink-0">
              <Image
                src={avatar.src}
                alt={avatar.alt}
                fill
                className="object-cover"
              />
            </div>
          ) : null}
          <div className="space-y-1 min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-xl font-bold text-foreground dark:text-white tracking-tight">
                {title}
              </h1>
              {socialLinks?.map((link, i) => (
                <a
                  key={i}
                  href={link.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:scale-110 transition-transform flex items-center"
                >
                  {link.icon}
                </a>
              ))}
              {status && (
                <span className={cn("text-[10px] font-bold px-2 py-0.5 rounded", status.className)}>
                  {status.label}
                </span>
              )}
            </div>
            {subtitle && (
              <div className="text-xs font-medium text-muted-foreground">
                {subtitle}
              </div>
            )}
          </div>
        </div>

        {/* Stats Section */}
        {stats && stats.length > 0 && (
          <>
            <div className="hidden md:block w-px h-10 bg-white/10" />
            <div className="flex items-center gap-8 text-center md:text-left">
              {stats.map((stat, i) => (
                <div key={i} className="flex flex-col items-start gap-1">
                  <span className="text-lg font-bold text-foreground dark:text-white">
                    {stat.value}
                  </span>
                  <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest leading-none">
                    {stat.label}
                  </span>
                </div>
              ))}
            </div>
          </>
        )}
      </div>

      {/* Action Buttons */}
      {actions && (
        <div className="flex items-center gap-3">
          {actions}
        </div>
      )}
    </div>
  );
};

export const DetailsHeader = React.memo(DetailsHeaderInner);
