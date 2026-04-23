"use client";

import React from "react";
import Image from "next/image";
import { cn } from "@/lib/utils";
import PlusCircle from "@/public/assets/saleque-icons/PlusCircle";
import Coin from "@/public/assets/saleque-icons/Coin";
import AIChatAAssitance from "@/public/assets/saleque-icons/AIChatAAssitance";
import ClockNew from "@/public/assets/saleque-icons/ClockNew";
import Alarm from "@/public/assets/saleque-icons/Alarm";
import { ProfileDropdown } from "./ProfileDropdown";
import { Sun, Moon } from "lucide-react"; // Fallback if no specific icon provided

interface TopbarPresenterProps {
  isProfileOpen: boolean;
  onToggleProfile: () => void;
  onCloseProfile: () => void;
  theme?: string;
  onToggleTheme: () => void;
}

export const TopbarPresenter: React.FC<TopbarPresenterProps> = ({
  isProfileOpen,
  onToggleProfile,
  onCloseProfile,
  onToggleTheme,
}) => {
  return (
    <header className="h-20 bg-(--topbar-bg) border-b px-4 flex items-center justify-between sticky top-0 z-30 transition-colors">
      <div className="flex items-center gap-4">
        {/* Placeholder if needed */}
      </div>

      <div className="flex items-center gap-2">
        {/* Action Buttons */}
        <button className="p-2.5 hover:bg-(--topbar-item-active) rounded-xl transition-colors">
          <PlusCircle className="w-6 h-6 text-muted-foreground hover:text-foreground" />
        </button>

        <button className="flex items-center gap-2 px-4 py-2 bg-muted dark:bg-[#1d1d1d] text-foreground dark:text-white rounded-xl hover:bg-opacity-80 transition-all border border-transparent hover:border-border">
          <Coin className="w-6 h-6" />
          <div className="flex items-center gap-1.5 font-semibold text-sm">
            <span>138</span>
            <span>|</span>
            {/* <span className="w-pw h-3 bg-muted rotate-12 mx-0.5" /> */}
            <span className="text-sm">Upgrade</span>
          </div>
        </button>

        {/* Theme Toggler */}
        <button
          onClick={onToggleTheme}
          className="p-2.5 bg-(--topbar-item-active) rounded-xl hover:bg-opacity-80 transition-colors"
        >
          <Sun className="w-5 h-5 text-amber-400 block dark:hidden" />
          <Moon className="w-5 h-5 text-indigo-400 hidden dark:block" />
        </button>

        <button className="p-2.5 hover:bg-(--topbar-item-active) rounded-xl transition-colors">
          <AIChatAAssitance className="w-6 h-6 text-muted-foreground hover:text-foreground" />
        </button>

        <button className="p-2.5 hover:bg-(--topbar-item-active) rounded-xl transition-colors">
          <ClockNew className="w-6 h-6 text-muted-foreground hover:text-foreground" />
        </button>

        <button className="p-2.5 hover:bg-(--topbar-item-active) rounded-xl transition-colors">
          <Alarm className="w-6 h-6 text-muted-foreground hover:text-foreground" />
        </button>

        {/* Profile Dropdown Trigger */}
        <div className="relative">
          <button
            onClick={onToggleProfile}
            className={cn(
              "relative w-10 h-10 rounded-full overflow-hidden border-2 transition-all p-0.5",
              isProfileOpen ? "border-primary" : "border-transparent hover:border-muted"
            )}
          >
            <Image
              src="/assets/RoundProfile.png"
              alt="Profile"
              fill
              className="object-cover rounded-full"
            />
          </button>
          
          <ProfileDropdown isOpen={isProfileOpen} onClose={onCloseProfile} />
        </div>
      </div>
    </header>
  );
};
