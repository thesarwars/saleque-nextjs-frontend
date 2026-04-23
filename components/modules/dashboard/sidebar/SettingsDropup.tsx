"use client";

import React from "react";
import Tutorial from "@/public/assets/saleque-icons/Tutorial";
import HelpCenter from "@/public/assets/saleque-icons/HelpCenter";
import Keyboard from "@/public/assets/saleque-icons/Keyboard";
import AiPrompt from "@/public/assets/saleque-icons/AiPrompt";
import Edit from "@/public/assets/saleque-icons/Edit";
import HelpAndSupport from "@/public/assets/saleque-icons/HelpAndSupport";
import { cn } from "@/lib/utils";

interface SettingsDropupProps {
  isOpen: boolean;
  isSidebarOpen: boolean;
  onClose: () => void;
  onOpenShortcuts: () => void;
  onOpenPromptTemplates: () => void;
}

export const SettingsDropup: React.FC<SettingsDropupProps> = ({ 
  isOpen, 
  isSidebarOpen,
  onClose, 
  onOpenShortcuts,
  onOpenPromptTemplates
}) => {
  if (!isOpen) return null;

  const menuItems = [
    { icon: <Tutorial className="w-4 h-4" />, label: "Get Started" },
    { icon: <HelpCenter className="w-4 h-4" />, label: "Help Center" },
    { 
      icon: <Keyboard className="w-4 h-4" />, 
      label: "Keyboard Shortcuts", 
      onClick: () => {
        onOpenShortcuts();
        onClose();
      } 
    },
    { 
      icon: <AiPrompt className="w-4 h-4" />, 
      label: "Prompt templates",
      onClick: () => {
        onOpenPromptTemplates();
        onClose();
      }
    },
    { icon: <Edit className="w-4 h-4" />, label: "Blog" },
    { icon: <HelpAndSupport className="w-4 h-4" />, label: "Contact Support" },
  ];

  return (
    <>
      <div className="fixed inset-0 z-40" onClick={onClose} />
      
      <div className={cn(
        "fixed w-[240px] bg-white dark:bg-[#040404] border rounded-xl shadow-2xl z-100 overflow-hidden animate-in fade-in slide-in-from-bottom-2 duration-200",
        isSidebarOpen ? "left-4 bottom-20" : "left-1 bottom-[180px]"
      )}>
        <div className="p-1.5 space-y-0.5">
          {menuItems.map((item, index) => (
            <button
              key={index}
              onClick={item.onClick}
              className="w-full flex items-center gap-3 px-3 py-2 rounded-lg hover:bg-muted dark:hover:bg-[#111111] transition-colors group"
            >
              <span className="text-muted-foreground group-hover:text-foreground transition-colors">
                {item.icon}
              </span>
              <span className="text-sm font-medium text-muted-foreground group-hover:text-foreground transition-colors">
                {item.label}
              </span>
            </button>
          ))}
        </div>
        
        <div className="p-1.5 border-t border-border/50 bg-muted/20">
          <button className="w-full flex items-center px-3 py-2 rounded-lg hover:bg-muted dark:hover:bg-[#111111] transition-colors text-[11px] text-muted-foreground hover:text-foreground">
            Terms of Services
          </button>
          <button className="w-full flex items-center px-3 py-2 rounded-lg hover:bg-muted dark:hover:bg-[#111111] transition-colors text-[11px] text-muted-foreground hover:text-foreground">
            Privacy Policy
          </button>
        </div>
      </div>
    </>
  );
};
