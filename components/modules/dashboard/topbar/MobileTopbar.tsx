"use client";

import { useState } from "react";
import { Menu, Sun, Moon, Search } from "lucide-react";
import { useTheme } from "next-themes";
import SearchModal from "@/components/modules/dashboard/Search/SearchModal";

interface MobileTopbarProps {
  onMenuClick: () => void;
}

export const MobileTopbar = ({ onMenuClick }: MobileTopbarProps) => {
  const { setTheme, resolvedTheme } = useTheme();
  const [isSearchOpen, setIsSearchOpen] = useState(false);

  const toggleTheme = () => {
    setTheme(resolvedTheme === "dark" ? "light" : "dark");
  };

  return (
    <>
      <header className="lg:hidden h-16 bg-(--topbar-bg) border-b px-4 flex items-center justify-between sticky top-0 z-30 transition-colors">
        {/* Left: Hamburger */}
        <button
          onClick={onMenuClick}
          aria-label="Open menu"
          className="p-2 -ml-2 hover:bg-(--topbar-item-active) rounded-xl transition-colors"
        >
          <Menu className="w-6 h-6 text-muted-foreground hover:text-foreground" />
        </button>

        {/* Center: Logo */}
        <span className="text-xl font-extrabold tracking-widest text-foreground select-none">
          SALEQUE
        </span>

        {/* Right: Theme toggle + Search */}
        <div className="flex items-center gap-1">
          <button
            onClick={toggleTheme}
            aria-label="Toggle theme"
            className="flex items-center justify-center w-10 h-10 rounded-xl hover:bg-(--topbar-item-active) transition-colors"
          >
            <Sun className="w-5 h-5 text-amber-400 block dark:hidden" />
            <Moon className="w-5 h-5 text-indigo-400 hidden dark:block" />
          </button>

          <button
            onClick={() => setIsSearchOpen(true)}
            aria-label="Search"
            className="flex items-center justify-center w-10 h-10 rounded-xl hover:bg-(--topbar-item-active) transition-colors text-muted-foreground hover:text-foreground"
          >
            <Search className="w-5 h-5" />
          </button>
        </div>
      </header>

      <SearchModal isOpen={isSearchOpen} onClose={() => setIsSearchOpen(false)} />
    </>
  );
};
