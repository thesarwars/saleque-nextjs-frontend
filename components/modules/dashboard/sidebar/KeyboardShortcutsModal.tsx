"use client";

import React from "react";
import Command from "@/public/assets/saleque-icons/Command";
import KeyboardSVGComponent from "@/public/assets/saleque-icons/Keyboard";
import Close from "@/public/assets/saleque-icons/Close";

interface KeyboardShortcutsModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const KeyboardShortcutsModal: React.FC<KeyboardShortcutsModalProps> = ({ 
  isOpen, 
  onClose 
}) => {
  if (!isOpen) return null;

  const shortcuts = [
    { label: "New Thread", keys: ["K"] },
    { label: "Search", keys: ["S"] },
    { label: "Open Settings", keys: [","] },
    { label: "Toggle Sidebar", keys: ["\\"] },
  ];

  return (
    <div className="fixed inset-0 z-100 flex items-center justify-center p-4">
      {/* Backdrop with Blur */}
      <div 
        className="absolute inset-0 bg-black/40 backdrop-blur-sm" 
        onClick={onClose} 
      />
      
      {/* Modal Content */}
      <div className="relative w-full max-w-md bg-white/90 dark:bg-[#040404]/90 backdrop-blur-md border border-white/20 dark:border-white/10 rounded-2xl shadow-2xl overflow-hidden animate-in zoom-in-95 duration-200">
        {/* Header */}
        <div className="px-6 py-4 border-b border-white/10 flex items-center justify-between bg-black/5 dark:bg-white/5">
          <div className="flex items-center gap-3">
            <KeyboardSVGComponent className="w-5 h-5 text-foreground"  />
            <h2 className="text-lg font-bold">Keyboard Shortcuts</h2>
          </div>
          <button 
            onClick={onClose}
            className="p-1 hover:bg-black/5 dark:hover:bg-white/5 rounded-md transition-colors text-muted-foreground hover:text-foreground"
          >
            <Close className="w-5 h-5" color="currentColor" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 space-y-4">
          <div className="space-y-1">
            {shortcuts.map((shortcut, index) => (
              <div 
                key={index}
                className="flex items-center justify-between py-3 border-b border-border/60 last:border-0"
              >
                <span className="text-sm font-medium text-muted-foreground">
                  {shortcut.label}
                </span>
                <div className="flex items-center gap-1">
                  <div className="w-7 h-7 flex items-center justify-center rounded-md bg-muted dark:bg-[#111111] border border-border/50 text-[11px] font-bold shadow-sm">
                    <Command className="w-3.5 h-3.5" />
                  </div>
                  {shortcut.keys.map((key, kIndex) => (
                    <div 
                      key={kIndex}
                      className="min-w-7 h-7 px-1.5 flex items-center justify-center rounded-md bg-muted dark:bg-[#111111] border border-border/50 text-[11px] font-bold shadow-sm"
                    >
                      {key}
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Footer */}
        <div className="px-6 py-4 bg-muted/30 dark:bg-white/5 border-t border-white/10 flex justify-end">
          <button 
            onClick={onClose}
            className="px-4 py-2 bg-foreground text-background rounded-lg text-sm font-bold hover:opacity-90 transition-opacity"
          >
            Got it
          </button>
        </div>
      </div>
    </div>
  );
};
