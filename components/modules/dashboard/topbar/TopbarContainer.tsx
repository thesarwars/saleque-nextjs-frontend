"use client";

import React, { useState } from "react";

import { useTheme } from "next-themes";
import { TopbarPresenter } from "./TopbarPresenter";

export const TopbarContainer: React.FC = () => {
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const { setTheme, resolvedTheme } = useTheme();

  const toggleProfile = () => {
    setIsProfileOpen(!isProfileOpen);
  };

  const closeProfile = () => {
    setIsProfileOpen(false);
  };

  const toggleTheme = () => {
    setTheme(resolvedTheme === "dark" ? "light" : "dark");
  };

  return (
    <TopbarPresenter
      isProfileOpen={isProfileOpen}
      onToggleProfile={toggleProfile}
      onCloseProfile={closeProfile}
      // theme={theme}
      onToggleTheme={toggleTheme}
    />
  );
};
