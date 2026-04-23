"use client";

import React, { useState } from "react";
import { SidebarPresenter } from "./SidebarPresenter";


export const SidebarContainer: React.FC = () => {
  const [isOpen, setIsOpen] = useState(true);

  const toggleSidebar = () => {
    setIsOpen(!isOpen);
  };

  return <SidebarPresenter isOpen={isOpen} onToggle={toggleSidebar} />;
};
