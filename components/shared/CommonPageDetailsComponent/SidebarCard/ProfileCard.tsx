"use client";

import React from "react";
import Image from "next/image";
import { cn } from "@/lib/utils";

interface ProfileCardProps {
  name: string;
  role: string;
  image?: string;
  className?: string;
}

const ProfileCard = ({ name, role, image, className }: ProfileCardProps) => {
  return (
    <div className={cn("p-4 flex items-center gap-4 hover:bg-muted/50 dark:hover:bg-white/5 transition-colors group/profile", className)}>
        <div className="relative w-10 h-10 rounded-lg overflow-hidden border border-border/50 dark:border-white/10 shrink-0 shadow-sm">
            <Image 
                src={image || "/assets/avatar.jpeg"} 
                alt={name} 
                fill 
                className="object-cover group-hover/profile:scale-105 transition-transform duration-300"
            />
        </div>
        <div className="flex flex-col min-w-0">
            <span className="text-sm font-bold text-foreground dark:text-white truncate tracking-tight">
                {name}
            </span>
            <span className="text-[11px] text-muted-foreground truncate font-medium mt-0.5 opacity-80">
                {role}
            </span>
        </div>
    </div>
  );
};

export default React.memo(ProfileCard);
