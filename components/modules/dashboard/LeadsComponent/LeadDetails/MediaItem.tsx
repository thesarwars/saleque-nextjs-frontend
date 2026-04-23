"use client";

import React from "react";
import FileText from "@/public/assets/saleque-icons/FileText";

interface MediaItemProps {
  item: {
    id: string;
    name: string;
    type: "pdf" | "image" | "doc";
    size: string;
    date: string;
    url: string;
  };
}

const MediaItemInner = ({ item }: MediaItemProps) => {
  return (
    <div className="px-6 py-5 flex items-center justify-between group hover:bg-white/5 transition-all cursor-pointer">
      <div className="flex items-center gap-4">
        <div className={`shrink-0 text-foreground dark:text-white group-hover:text-blue-500 transition-colors`}>
          <FileText width={24} height={24} color="currentColor" />
        </div>
        <div className="flex flex-col gap-0.5">
          <span className="text-[13px] font-bold text-foreground dark:text-white tracking-tight truncate max-w-[200px] block">
            {item.name}
          </span>
          <span className="text-[11px] font-medium text-muted-foreground">
            {item.size} • {item.date}
          </span>
        </div>
      </div>
      
      <div className="opacity-0 group-hover:opacity-100 transition-opacity">
        <button className="text-[11px] font-bold text-blue-500 hover:text-blue-400 underline underline-offset-4">
          Download
        </button>
      </div>
    </div>
  );
};

export const MediaItem = React.memo(MediaItemInner);
export default MediaItem;
