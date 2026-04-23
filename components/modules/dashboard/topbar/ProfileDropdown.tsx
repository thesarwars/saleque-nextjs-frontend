"use client";

import React from "react";
import Image from "next/image";
import Link from "next/link";
import Upgrade from "@/public/assets/saleque-icons/Upgrade";
import Gift from "@/public/assets/saleque-icons/Gift";
import Alarm from "@/public/assets/saleque-icons/Alarm";
import Settings from "@/public/assets/saleque-icons/Settings";
import Logout from "@/public/assets/saleque-icons/Logout";

interface ProfileDropdownProps {
  isOpen: boolean;
  onClose: () => void;
}

export const ProfileDropdown: React.FC<ProfileDropdownProps> = ({ isOpen, onClose }) => {
  if (!isOpen) return null;

  return (
    <>
      {/* Backdrop for closing */}
      <div className="fixed inset-0 z-40" onClick={onClose} />
      
      <div className="absolute right-0 top-full mt-2 w-72 bg-white dark:bg-[#040404] border rounded-xl shadow-2xl z-50 overflow-hidden animate-in fade-in zoom-in duration-200">
        {/* Header */}
        <div className="p-4 flex items-center gap-3 bg-muted/30">
          <div className="relative w-12 h-12 rounded-full overflow-hidden border-2 border-primary/20">
            <Image
              src="/assets/RoundProfile.png"
              alt="Profile"
              fill
              className="object-cover"
            />
          </div>
          <div className="flex flex-col gap-0.5">
            <span className="font-semibold text-sm">elegantitltd</span>
            <span className="text-xs text-muted-foreground italic">elegantitltd@gmail.com</span>
          </div>
        </div>

        {/* Options */}
        <div className="p-2 space-y-0.5">
          <button className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg hover:bg-muted dark:hover:bg-[#111111] transition-colors group">
            <Upgrade className="w-5 h-5 font-bold" />
            <span className="text-sm font-semibold bg-gradient-to-r from-[#FF5E15] via-[#F42AA4] to-[#576BFF] bg-clip-text text-transparent">
              Upgrade
            </span>
          </button>

          <Link
            href="/refer"
            onClick={onClose}
            className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg hover:bg-muted dark:hover:bg-[#111111] transition-colors group"
          >
            <Gift className="w-5 h-5 text-muted-foreground group-hover:text-foreground" />
            <span className="text-sm text-muted-foreground group-hover:text-foreground">Refer and Earn</span>
          </Link>

          <Link
            href="/reminder"
            onClick={onClose}
            className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg hover:bg-muted dark:hover:bg-[#111111] transition-colors group"
          >
            <Alarm className="w-5 h-5 text-muted-foreground group-hover:text-foreground" />
            <span className="text-sm text-muted-foreground group-hover:text-foreground">Reminder</span>
          </Link>

          <Link
            href="/settings/profile"
            onClick={onClose}
            className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg hover:bg-muted dark:hover:bg-[#111111] transition-colors group"
          >
            <Settings className="w-5 h-5 text-muted-foreground group-hover:text-foreground" />
            <span className="text-sm text-muted-foreground group-hover:text-foreground">Settings</span>
          </Link>

          <hr className="my-2 border-muted" />

          <button className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg hover:bg-muted dark:hover:bg-[#111111] transition-colors group">
            <Logout className="w-5 h-5 text-muted-foreground group-hover:text-foreground" />
            <span className="text-sm text-muted-foreground group-hover:text-foreground">Logout</span>
          </button>
        </div>
      </div>
    </>
  );
};

