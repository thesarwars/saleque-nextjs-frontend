"use client";

import React from "react";

import { Note } from "../types";

interface NotesItemProps {
  note: Note;
}

const NotesItemInner = ({ note }: NotesItemProps) => {
  return (
    <div className="px-6 py-5 flex flex-col gap-2 group hover:bg-white/5 transition-all cursor-pointer">
      <div className="flex items-center justify-between gap-4 w-full">
        <span className="text-xs font-bold text-blue-500 tracking-tight">
          {note.author}
        </span>
        <span className="text-[11px] font-medium text-muted-foreground uppercase tracking-wider">
          {note.date}
        </span>
      </div>
      <p className="text-[13px] font-medium text-foreground dark:text-white/90 leading-relaxed group-hover:text-white transition-colors">
        {note.content}
      </p>
    </div>
  );
};

export const NotesItem = React.memo(NotesItemInner);
export default NotesItem;
