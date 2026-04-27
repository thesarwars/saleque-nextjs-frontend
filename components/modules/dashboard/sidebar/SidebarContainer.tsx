"use client";

import  { useState } from "react";
import { SidebarPresenter } from "./SidebarPresenter";


export const SidebarContainer= () => {
  const [isOpen, setIsOpen] = useState(true);

  const toggleSidebar = () => {
    setIsOpen(!isOpen);
  };

  return <SidebarPresenter isOpen={isOpen} onToggle={toggleSidebar} />;
};
