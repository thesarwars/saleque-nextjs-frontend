"use client";

import React from "react";

interface TagItemProps {
  tag: string;
}

const TagItem = ({ tag }: TagItemProps) => {
  return (
    <span 
      className="px-4 py-2 bg-white/5 hover:bg-white/10 dark:bg-white/5 dark:hover:bg-white/10 border border-border/50 dark:border-white/5 rounded-xl text-xs font-bold text-muted-foreground hover:text-foreground dark:hover:text-white transition-all cursor-pointer shadow-sm hover:scale-105 active:scale-95"
    >
      {tag}
    </span>
  );
};

export default React.memo(TagItem);
