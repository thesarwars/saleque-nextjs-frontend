"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useTheme } from "next-themes";
import { TopbarPresenter } from "./TopbarPresenter";
import { useNotificationPolling } from "@/hooks/useNotificationPolling";

export const TopbarContainer = () => {
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [isNotificationsOpen, setIsNotificationsOpen] = useState(false);
  const [isRemindersOpen, setIsRemindersOpen] = useState(false);
  const { setTheme, resolvedTheme } = useTheme();
  const router = useRouter();

  const { unreadCount, recent, refetch, markRead } = useNotificationPolling();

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

  const handleNotificationClick = async (id: string) => {
    const notification = recent.find((n) => n.id === id);
    await markRead(id);
    refetch();
    if (notification?.deepLink) {
      router.push(notification.deepLink);
    }
    closeNotifications();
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
      unreadCount={unreadCount}
      notifications={recent}
      onNotificationClick={handleNotificationClick}
    />
  );
};
