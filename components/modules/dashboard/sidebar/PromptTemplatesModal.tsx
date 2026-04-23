"use client";

import React, { useState } from "react";
import AiPrompt from "@/public/assets/saleque-icons/AiPrompt";
import QueryCircle from "@/public/assets/saleque-icons/QueryCircle";
import Search from "@/public/assets/saleque-icons/Search";
import CartBag from "@/public/assets/saleque-icons/CartBag";
import Lightning from "@/public/assets/saleque-icons/Lightning";
import ScheduleCalendar from "@/public/assets/saleque-icons/ScheduleCalendar";
import BoardDeals from "@/public/assets/saleque-icons/BoardDeals";
import ListChecks from "@/public/assets/saleque-icons/ListChecks";
import Copy from "@/public/assets/saleque-icons/Copy";
import Close from "@/public/assets/saleque-icons/Close";
import { cn } from "@/lib/utils";

interface PromptTemplatesModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const CATEGORIES = [
  { id: "compose", label: "Compose", icon: <CartBag className="w-4 h-4" />, count: 7 },
  { id: "productivity", label: "Productivity", icon: <Lightning className="w-4 h-4" />, count: 3 },
  { id: "schedule", label: "Schedule", icon: <ScheduleCalendar className="w-4 h-4" />, count: 1 },
  { id: "deal", label: "Deal", icon: <BoardDeals className="w-4 h-4" />, count: 2 },
  { id: "task", label: "Task", icon: <ListChecks className="w-4 h-4" />, count: 1 },
];

const TEMPLATES = [
  {
    id: 1,
    title: "SEO Generator",
    description: "Build an interface where users can describe a product or service. When submitted, generate relevant SEO content using the automation webhook, ask AI, and webhook response.",
    category: "compose"
  },
  {
    id: 2,
    title: "Presentation",
    description: "Build a presentation interface that creates a project to store relevant information based on a user's description. Display all created presentations in the interface.",
    category: "compose"
  },
  {
    id: 3,
    title: "Contact Form",
    description: "Build a contact form that collects customer information and stores it in a project.",
    category: "compose"
  },
  {
    id: 4,
    title: "Landing Page",
    description: "Build a modern landing page with hero section, features showcase, testimonials, pricing table, and call-to-action buttons. Include responsive design and smooth animations.",
    category: "productivity"
  },
  {
    id: 5,
    title: "Waitlist",
    description: "Build an interface where users can describe a product or service. When submitted, generate relevant SEO content using the automation webhook, ask AI, and webhook response.",
    category: "productivity"
  }
];

export const PromptTemplatesModal: React.FC<PromptTemplatesModalProps> = ({ 
  isOpen, 
  onClose 
}) => {
  const [activeCategory, setActiveCategory] = useState("compose");
  const [searchQuery, setSearchQuery] = useState("");

  if (!isOpen) return null;

  const filteredTemplates = TEMPLATES.filter(t => 
    t.category === activeCategory && 
    t.title.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="fixed inset-0 z-110 flex items-center justify-center p-6">
      {/* Backdrop */}
      <div 
        className="absolute inset-0 bg-black/60 backdrop-blur-sm" 
        onClick={onClose} 
      />
      
      {/* Modal Content */}
      <div className="relative w-full max-w-5xl h-[80vh] bg-white dark:bg-[#0A0A0A] border border-border/50 dark:border-white/10 rounded-3xl shadow-2xl flex flex-col overflow-hidden animate-in zoom-in-95 duration-200">
        
        {/* Header */}
        <div className="px-8 py-6 border-b border-border/50 dark:border-white/5 flex items-center justify-between bg-black/2 dark:bg-white/2">
          <div className="flex items-center gap-3">
            <AiPrompt className="w-6 h-6 text-foreground dark:text-white" color="currentColor" />
            <h2 className="text-xl font-bold text-foreground dark:text-white">Prompt Templates</h2>
          </div>
          
          <div className="flex items-center gap-4">
            <button className="flex items-center gap-2 px-4 py-2 rounded-xl border border-border/50 hover:bg-muted dark:hover:bg-white/5 transition-colors text-sm font-medium text-muted-foreground">
              <QueryCircle className="w-4 h-4" />
              <span>Learn More</span>
            </button>
            <div className="relative group flex items-center">
              <Search className="absolute left-3.5 w-5 h-5 top-3 text-muted-foreground transition-colors group-hover:text-foreground" />
              <input 
                type="text"
                placeholder="Search templates..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-11 pr-4 py-2 w-64 bg-transparent border border-border/50 dark:border-white/10 rounded-xl text-sm focus:outline-none focus:border-foreground/20 dark:focus:border-white/20 transition-all text-foreground dark:text-white placeholder:text-muted-foreground/50"
              />
            </div>
            <button 
              onClick={onClose}
              className="p-2 hover:bg-black/5 dark:hover:bg-white/5 rounded-xl transition-colors text-muted-foreground hover:text-foreground dark:text-muted-foreground dark:hover:text-white"
            >
              <Close className="w-5 h-5" color="currentColor" />
            </button>
          </div>
        </div>

        {/* Main Body */}
        <div className="flex flex-1 overflow-hidden">
          {/* Left Sidebar - Categories */}
          <div className="w-64 border-r border-border/50 dark:border-white/5 p-6 space-y-2">
            {CATEGORIES.map((cat) => (
              <button
                key={cat.id}
                onClick={() => setActiveCategory(cat.id)}
                className={cn(
                  "w-full flex items-center justify-between px-4 py-3 rounded-xl transition-all group",
                  activeCategory === cat.id 
                    ? "bg-muted dark:bg-white/5 text-foreground dark:text-white" 
                    : "text-muted-foreground hover:bg-muted/50 dark:hover:bg-white/2 hover:text-foreground dark:hover:text-white"
                )}
              >
                <div className="flex items-center gap-3">
                  <span className={cn(
                    "transition-colors",
                    activeCategory === cat.id ? "text-foreground dark:text-white" : "text-muted-foreground group-hover:text-foreground dark:group-hover:text-white"
                  )}>
                    {cat.icon}
                  </span>
                  <span className="text-sm font-semibold">{cat.label}</span>
                </div>
                <span className={cn(
                  "px-2 py-0.5 rounded-md text-[10px] font-bold transition-all",
                  activeCategory === cat.id 
                    ? "bg-foreground/10 dark:bg-white/10 text-foreground dark:text-white" 
                    : "bg-muted dark:bg-white/3 text-muted-foreground group-hover:bg-muted/80 dark:group-hover:bg-white/5"
                )}>
                  {cat.count}
                </span>
              </button>
            ))}
          </div>

          {/* Right Content - Templates */}
          <div className="flex-1 overflow-y-auto p-8 scrollbar-none space-y-6">
            <div className="grid gap-4">
              {filteredTemplates.map((template) => (
                <div 
                  key={template.id}
                  className="p-6 rounded-2xl border border-border/50 dark:border-white/5 bg-muted/30 dark:bg-white/2 hover:bg-muted/50 dark:hover:bg-white/4 hover:border-foreground/10 dark:hover:border-white/10 transition-all group"
                >
                  <div className="flex items-start justify-between mb-2">
                    <h3 className="text-base font-bold text-foreground dark:text-white">{template.title}</h3>
                    <button className="flex items-center gap-2 px-3 py-1.5 rounded-lg border border-border/50 dark:border-white/10 opacity-0 group-hover:opacity-100 transition-all hover:bg-muted dark:hover:bg-white/5 text-xs font-bold text-muted-foreground hover:text-foreground dark:hover:text-white">
                      <Copy className="w-3.5 h-3.5" />
                      <span>Copy</span>
                    </button>
                  </div>
                  <p className="text-sm text-muted-foreground leading-relaxed max-w-2xl">
                    {template.description}
                  </p>
                </div>
              ))}
              {filteredTemplates.length === 0 && (
                <div className="h-64 flex flex-col items-center justify-center text-muted-foreground">
                  <span className="text-sm italic">No templates found in this category.</span>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
