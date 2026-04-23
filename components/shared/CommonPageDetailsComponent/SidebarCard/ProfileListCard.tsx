"use client";

import React, { useState } from "react";
import CaretDown from "@/public/assets/saleque-icons/Dropdown";
import Plus from "@/public/assets/saleque-icons/Plus";
import ProfileCard from "./ProfileCard";
import { cn } from "@/lib/utils";

interface ProfileItem {
  name: string;
  role: string;
  image?: string;
}

interface ProfileListCardProps {
  title: string;
  profiles: ProfileItem[];
  onAddClick?: () => void;
}

const ProfileListCard = ({ title, profiles, onAddClick }: ProfileListCardProps) => {
  const [isOpen, setIsOpen] = useState(true);

  return (
    <div className="flex flex-col w-full">
      <div 
        className="flex items-center justify-between gap-2 mb-6 select-none"
      >
        <div 
            onClick={() => setIsOpen(!isOpen)}
            className="flex items-center gap-2 group cursor-pointer w-fit"
        >
            <h3 className="text-base font-bold text-foreground dark:text-white tracking-tight group-hover:text-blue-500 transition-colors">
                {title} {profiles.length > 0 && `(${profiles.length})`}
            </h3>
            <CaretDown 
                width={18} height={18} color="currentColor" 
                className={cn(
                    "opacity-40 group-hover:opacity-100 transition-all duration-300",
                    !isOpen && "-rotate-90"
                )}
            />
        </div>

        {onAddClick && (
            <button 
                onClick={onAddClick}
                className="p-1.5 hover:bg-muted dark:hover:bg-white/5 rounded-md text-muted-foreground hover:text-foreground dark:hover:text-white transition-all active:scale-90"
            >
                <Plus width={18} height={18} color="currentColor" />
            </button>
        )}
      </div>

      <div className={cn(
        "grid transition-all duration-300 ease-in-out",
        isOpen ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"
      )}>
        <div className="overflow-hidden">
          <div className="bg-white dark:bg-[#111111] border border-border/50 dark:border-white/5 rounded-2xl overflow-hidden shadow-sm divide-y divide-border/50 dark:divide-white/5">
            {profiles.length > 0 ? (
                profiles.map((profile, index) => (
                    <ProfileCard 
                        key={index}
                        name={profile.name}
                        role={profile.role}
                        image={profile.image}
                    />
                ))
            ) : (
                <div className="p-8 text-center text-muted-foreground italic text-xs">
                    No contacts assigned.
                </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProfileListCard;
