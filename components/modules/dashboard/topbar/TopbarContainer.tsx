"use client";

import  { useState } from "react";

import { useTheme } from "next-themes";
import { TopbarPresenter } from "./TopbarPresenter";

export const TopbarContainer = () => {
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [isNotificationsOpen, setIsNotificationsOpen] = useState(false);
  const [isRemindersOpen, setIsRemindersOpen] = useState(false);
  const { setTheme, resolvedTheme } = useTheme();

  const toggleProfile = () => {
    setIsProfileOpen(!isProfileOpen);
    setIsNotificationsOpen(false);
    setIsRemindersOpen(false);
  };

  const closeProfile = () => {
    setIsProfileOpen(false);
  };

  const toggleNotifications = () => {
    setIsNotificationsOpen(!isNotificationsOpen);
    setIsProfileOpen(false);
    setIsRemindersOpen(false);
  };

  const closeNotifications = () => {
    setIsNotificationsOpen(false);
  };

  const toggleReminders = () => {
    setIsRemindersOpen(!isRemindersOpen);
    setIsProfileOpen(false);
    setIsNotificationsOpen(false);
  };

  const closeReminders = () => {
    setIsRemindersOpen(false);
  };

  const toggleTheme = () => {
    setTheme(resolvedTheme === "dark" ? "light" : "dark");
  };

  return (
    <TopbarPresenter
      isProfileOpen={isProfileOpen}
      onToggleProfile={toggleProfile}
      onCloseProfile={closeProfile}
      isNotificationsOpen={isNotificationsOpen}
      onToggleNotifications={toggleNotifications}
      onCloseNotifications={closeNotifications}
      isRemindersOpen={isRemindersOpen}
      onToggleReminders={toggleReminders}
      onCloseReminders={closeReminders}
      onToggleTheme={toggleTheme}
    />
  );
};
