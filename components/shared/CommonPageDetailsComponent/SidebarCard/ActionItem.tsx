"use client";

import React from "react";
import Email from "@/public/assets/saleque-icons/Email";
import Call from "@/public/assets/saleque-icons/Call";
import FileText from "@/public/assets/saleque-icons/FileText";
import Meeting from "@/public/assets/saleque-icons/Meeting";

import { Action } from "../types";

interface ActionItemProps {
  action: Action;
}

const ActionItem = ({ action }: ActionItemProps) => {
  const getIcon = (title: string) => {
    const t = title.toLowerCase();
    const iconProps = { width: 22, height: 22, color: "currentColor" };
    if (t.includes("email")) return <Email {...iconProps} />;
    if (t.includes("call")) return <Call {...iconProps} />;
    if (t.includes("proposal")) return <FileText {...iconProps} />;
    if (t.includes("meeting")) return <Meeting {...iconProps} />;
    return <Email {...iconProps} />;
  };

  return (
    <div className="px-6 py-5 flex items-center justify-between group hover:bg-white/5 transition-all cursor-pointer">
      <div className="flex items-center gap-4">
        <div className="shrink-0 text-foreground dark:text-white group-hover:text-blue-500 transition-colors">
          {getIcon(action.title)}
        </div>
        <div className="flex flex-col gap-0.5">
          <span className="text-[13px] font-bold text-foreground dark:text-white tracking-tight">{action.title}</span>
          <span className="text-[11px] font-medium text-muted-foreground group-hover:text-foreground dark:group-hover:text-white transition-colors">
            {action.description}
          </span>
        </div>
      </div>
      <span className={`text-[10px] font-bold px-2 py-0.5 rounded transition-transform group-hover:scale-105 ${
        action.priority === "High" ? "text-red-500 bg-red-500/10" : "text-amber-500 bg-amber-500/10 shadow-sm"
      }`}>
        {action.priority} Priority
      </span>
    </div>
  );
};

export default React.memo(ActionItem);
