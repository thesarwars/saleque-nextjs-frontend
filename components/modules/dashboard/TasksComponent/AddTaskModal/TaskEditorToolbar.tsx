"use client";

import React, { useState, useRef, useEffect } from "react";
import { Editor, useEditorState } from "@tiptap/react";
import {
  Bold,
  Italic,
  Underline,
  Strikethrough,
  ChevronDown,
  ChevronRight,
  List,
  ListOrdered,
  CheckSquare,
  AlignLeft,
  AlignCenter,
  AlignRight,
  Link as LinkIcon,
  Minus,
  Eraser,
  Undo,
  Redo,
  Type,
  Highlighter,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { FileUploadButton } from "./FileUploadButton";

// ─── Types ────────────────────────────────────────────────────────────────────
type DropdownId =
  | "heading"
  | "list"
  | "fontFamily"
  | "fontSize"
  | "textColor"
  | "highlight"
  | "link"
  | null;

interface TaskEditorToolbarProps {
  editor: Editor;
  onFilesAdd: (files: File[]) => void;
}

// ─── Constants ────────────────────────────────────────────────────────────────
const FONT_FAMILIES = ["Default", "Inter", "Lato", "Roboto", "Georgia", "Monospace"];
const FONT_SIZES = ["12", "14", "16", "18", "20", "24", "28", "32"];

const TEXT_COLORS = [
  "#000000", "#ffffff", "#ef4444", "#f97316",
  "#eab308", "#22c55e", "#3b82f6", "#8b5cf6",
  "#ec4899", "#06b6d4", "#64748b", "#7c3aed",
];

const HIGHLIGHT_COLORS = [
  "#fef08a", "#bbf7d0", "#bfdbfe", "#fde68a",
  "#f9a8d4", "#c4b5fd", "#fed7aa", "#a7f3d0",
  "transparent",
];

// ─── Shared toolbar button ─────────────────────────────────────────────────────
/**
 * TBtn — All toolbar buttons share this component.
 * Critically: onMouseDown ALWAYS calls e.preventDefault() to prevent the
 * TipTap editor from losing focus when a toolbar button is clicked.
 * This is the root fix for the "modal closes / active state disappears" bug.
 */
const TBtn = ({
  onClick,
  isActive = false,
  disabled = false,
  title,
  children,
  className,
}: {
  onClick?: () => void;
  isActive?: boolean;
  disabled?: boolean;
  title?: string;
  children: React.ReactNode;
  className?: string;
}) => (
  <button
    type="button"
    onMouseDown={(e) => e.preventDefault()}
    onClick={onClick}
    disabled={disabled}
    title={title}
    className={cn(
      "p-1.5 rounded transition-colors shrink-0 flex items-center justify-center",
      "text-muted-foreground hover:bg-muted dark:hover:bg-white/10 hover:text-foreground dark:hover:text-white",
      isActive && "bg-blue-500/10 text-blue-500 dark:text-blue-400",
      disabled && "opacity-40 cursor-not-allowed pointer-events-none",
      className
    )}
  >
    {children}
  </button>
);

const ToolbarDivider = () => (
  <div className="w-px h-4 bg-border/50 dark:bg-white/10 mx-0.5 shrink-0" />
);

// ─── Main Toolbar ─────────────────────────────────────────────────────────────
export const TaskEditorToolbar = ({ editor, onFilesAdd }: TaskEditorToolbarProps) => {
  const [showAdvanced, setShowAdvanced] = useState(false);
  const [openDropdown, setOpenDropdown] = useState<DropdownId>(null);
  const [linkInput, setLinkInput] = useState("");
  const toolbarRef = useRef<HTMLDivElement>(null);

  // ── useEditorState: the ONLY correct way to get reactive active-state in TipTap v3.
  // Calling editor.isActive() directly in JSX does NOT trigger re-renders on cursor move.
  const es = useEditorState({
    editor,
    selector: (ctx) => ({
      isBold: ctx.editor.isActive("bold"),
      isItalic: ctx.editor.isActive("italic"),
      isUnderline: ctx.editor.isActive("underline"),
      isStrike: ctx.editor.isActive("strike"),
      isH1: ctx.editor.isActive("heading", { level: 1 }),
      isH2: ctx.editor.isActive("heading", { level: 2 }),
      isH3: ctx.editor.isActive("heading", { level: 3 }),
      isBulletList: ctx.editor.isActive("bulletList"),
      isOrderedList: ctx.editor.isActive("orderedList"),
      isTaskList: ctx.editor.isActive("taskList"),
      isAlignLeft: ctx.editor.isActive({ textAlign: "left" }),
      isAlignCenter: ctx.editor.isActive({ textAlign: "center" }),
      isAlignRight: ctx.editor.isActive({ textAlign: "right" }),
      isLink: ctx.editor.isActive("link"),
      canUndo: ctx.editor.can().undo(),
      canRedo: ctx.editor.can().redo(),
    }),
  });

  // ── Close any open dropdown when clicking outside the toolbar ──────────────
  useEffect(() => {
    if (!openDropdown) return;
    const handleOutside = (e: MouseEvent) => {
      if (toolbarRef.current && !toolbarRef.current.contains(e.target as Node)) {
        setOpenDropdown(null);
      }
    };
    document.addEventListener("mousedown", handleOutside);
    return () => document.removeEventListener("mousedown", handleOutside);
  }, [openDropdown]);

  // ─── Helpers ────────────────────────────────────────────────────────────────
  const toggleDropdown = (id: DropdownId) => {
    setOpenDropdown((prev) => (prev === id ? null : id));
  };

  const headingLabel = es?.isH1
    ? "H1"
    : es?.isH2
    ? "H2"
    : es?.isH3
    ? "H3"
    : "HN";

  const isAnyHeading = es?.isH1 || es?.isH2 || es?.isH3;
  const isAnyList = es?.isBulletList || es?.isOrderedList || es?.isTaskList;

  const handleSaveLink = () => {
    const url = linkInput.trim();
    if (url) {
      const href = url.startsWith("http") ? url : `https://${url}`;
      editor.chain().focus().extendMarkRange("link").setLink({ href }).run();
    } else {
      editor.chain().focus().unsetLink().run();
    }
    setOpenDropdown(null);
    setLinkInput("");
  };

  // Eraser: clears BOTH inline marks (bold, color…) AND block-level nodes (headings, alignment)
  const handleEraser = () => {
    editor.chain().focus().clearNodes().unsetAllMarks().run();
  };

  // ─── Dropdown base classes ───────────────────────────────────────────────────
  const dropdownCls =
    "absolute top-full left-0 mt-1 z-50 bg-white dark:bg-[#232323] border border-border dark:border-white/10 rounded-lg shadow-xl py-1";
  const dropdownItemCls =
    "w-full text-left px-3 py-1.5 text-sm transition-colors hover:bg-muted dark:hover:bg-white/5 text-foreground dark:text-white";

  // ─── Render ──────────────────────────────────────────────────────────────────
  return (
    <div
      ref={toolbarRef}
      className="border-b border-border/50 dark:border-white/5 bg-gray-50/50 dark:bg-[#171716]"
    >
      {/* ════════════════════════════════════════════════════════════════════════
          PRIMARY ROW — always visible
          B  I  U  S  |  HN▾  |  ☰▾  |                              >>
          ════════════════════════════════════════════════════════════════════════ */}
      <div className="flex items-center gap-0.5 p-1.5 px-2">
        {/* Basic formatting */}
        <TBtn
          onClick={() => editor.chain().focus().toggleBold().run()}
          isActive={es?.isBold}
          title="Bold (Ctrl+B)"
        >
          <Bold className="w-4 h-4" />
        </TBtn>
        <TBtn
          onClick={() => editor.chain().focus().toggleItalic().run()}
          isActive={es?.isItalic}
          title="Italic (Ctrl+I)"
        >
          <Italic className="w-4 h-4" />
        </TBtn>
        <TBtn
          onClick={() => editor.chain().focus().toggleUnderline().run()}
          isActive={es?.isUnderline}
          title="Underline (Ctrl+U)"
        >
          <Underline className="w-4 h-4" />
        </TBtn>
        <TBtn
          onClick={() => editor.chain().focus().toggleStrike().run()}
          isActive={es?.isStrike}
          title="Strikethrough"
        >
          <Strikethrough className="w-4 h-4" />
        </TBtn>

        <ToolbarDivider />

        {/* ── Heading dropdown ─────────────────────────────────────────────── */}
        <div className="relative shrink-0">
          <button
            type="button"
            onMouseDown={(e) => {
              e.preventDefault();
              toggleDropdown("heading");
            }}
            title="Heading"
            className={cn(
              "flex items-center gap-1 px-1.5 py-1 text-[13px] font-semibold rounded transition-colors",
              "text-muted-foreground hover:bg-muted dark:hover:bg-white/10 hover:text-foreground dark:hover:text-white",
              isAnyHeading && "bg-blue-500/10 text-blue-500 dark:text-blue-400"
            )}
          >
            {headingLabel}
            <ChevronDown
              className={cn(
                "w-3 h-3 transition-transform duration-150",
                openDropdown === "heading" && "rotate-180"
              )}
            />
          </button>

          {openDropdown === "heading" && (
            <div
              className={cn(dropdownCls, "min-w-[130px]")}
              onMouseDown={(e) => e.preventDefault()}
            >
              {[
                {
                  label: "Normal",
                  active: !isAnyHeading,
                  action: () => editor.chain().focus().setParagraph().run(),
                },
                {
                  label: "Heading 1",
                  active: es?.isH1,
                  action: () => editor.chain().focus().toggleHeading({ level: 1 }).run(),
                },
                {
                  label: "Heading 2",
                  active: es?.isH2,
                  action: () => editor.chain().focus().toggleHeading({ level: 2 }).run(),
                },
                {
                  label: "Heading 3",
                  active: es?.isH3,
                  action: () => editor.chain().focus().toggleHeading({ level: 3 }).run(),
                },
              ].map((item) => (
                <button
                  key={item.label}
                  type="button"
                  onMouseDown={(e) => {
                    e.preventDefault();
                    item.action();
                    setOpenDropdown(null);
                  }}
                  className={cn(
                    dropdownItemCls,
                    item.active && "text-blue-500 dark:text-blue-400 font-medium"
                  )}
                >
                  {item.label}
                </button>
              ))}
            </div>
          )}
        </div>

        <ToolbarDivider />

        {/* ── List dropdown ────────────────────────────────────────────────── */}
        <div className="relative shrink-0">
          <button
            type="button"
            onMouseDown={(e) => {
              e.preventDefault();
              toggleDropdown("list");
            }}
            title="List"
            className={cn(
              "flex items-center gap-1 px-1.5 py-1 rounded transition-colors",
              "text-muted-foreground hover:bg-muted dark:hover:bg-white/10 hover:text-foreground dark:hover:text-white",
              isAnyList && "bg-blue-500/10 text-blue-500 dark:text-blue-400"
            )}
          >
            <List className="w-4 h-4" />
            <ChevronDown
              className={cn(
                "w-3 h-3 transition-transform duration-150",
                openDropdown === "list" && "rotate-180"
              )}
            />
          </button>

          {openDropdown === "list" && (
            <div
              className={cn(dropdownCls, "min-w-[160px]")}
              onMouseDown={(e) => e.preventDefault()}
            >
              {[
                {
                  label: "Bulleted List",
                  icon: <List className="w-4 h-4" />,
                  active: es?.isBulletList,
                  action: () => editor.chain().focus().toggleBulletList().run(),
                },
                {
                  label: "Numbered List",
                  icon: <ListOrdered className="w-4 h-4" />,
                  active: es?.isOrderedList,
                  action: () => editor.chain().focus().toggleOrderedList().run(),
                },
                {
                  label: "Checklist",
                  icon: <CheckSquare className="w-4 h-4" />,
                  active: es?.isTaskList,
                  action: () => editor.chain().focus().toggleTaskList().run(),
                },
              ].map((item) => (
                <button
                  key={item.label}
                  type="button"
                  onMouseDown={(e) => {
                    e.preventDefault();
                    item.action();
                    setOpenDropdown(null);
                  }}
                  className={cn(
                    dropdownItemCls,
                    "flex items-center gap-2",
                    item.active && "text-blue-500 dark:text-blue-400 font-medium"
                  )}
                >
                  {item.icon}
                  {item.label}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Push the >> toggle to the right */}
        <div className="flex-1" />

        {/* ── Advanced toggle (>>) ─────────────────────────────────────────── */}
        <button
          type="button"
          onMouseDown={(e) => {
            e.preventDefault();
            setShowAdvanced((p) => !p);
          }}
          title={showAdvanced ? "Hide advanced options" : "Show advanced options"}
          className={cn(
            "flex items-center gap-0.5 px-2 py-1 text-xs font-medium rounded transition-colors shrink-0",
            "text-muted-foreground hover:bg-muted dark:hover:bg-white/10 hover:text-foreground dark:hover:text-white",
            showAdvanced && "bg-muted dark:bg-white/10 text-foreground dark:text-white"
          )}
        >
          <ChevronRight
            className={cn(
              "w-4 h-4 transition-transform duration-200",
              showAdvanced && "rotate-90"
            )}
          />
        </button>
      </div>

      {/* ════════════════════════════════════════════════════════════════════════
          ADVANCED ROW — revealed when >> is clicked
          Font▾  16▾  |  A▾  🖊▾  |  ←  ⏎  →  |  📎  🔗  —  |  🧹  ↩  ↪
          ════════════════════════════════════════════════════════════════════════ */}
      {showAdvanced && (
        <div className="flex items-center gap-0.5 p-1.5 px-2 border-t border-border/50 dark:border-white/5 flex-wrap">

          {/* ── Font Family ─────────────────────────────────────────────────── */}
          <div className="relative shrink-0">
            <button
              type="button"
              onMouseDown={(e) => {
                e.preventDefault();
                toggleDropdown("fontFamily");
              }}
              title="Font Family"
              className="flex items-center gap-1 px-2 py-1 text-[13px] font-medium rounded transition-colors text-muted-foreground hover:bg-muted dark:hover:bg-white/10 hover:text-foreground dark:hover:text-white"
            >
              Font
              <ChevronDown
                className={cn(
                  "w-3 h-3 transition-transform duration-150",
                  openDropdown === "fontFamily" && "rotate-180"
                )}
              />
            </button>
            {openDropdown === "fontFamily" && (
              <div
                className={cn(dropdownCls, "min-w-[160px] max-h-[250px] overflow-y-auto custom-scrollbar")}
                onMouseDown={(e) => e.preventDefault()}
              >
                {FONT_FAMILIES.map((font) => (
                  <button
                    key={font}
                    type="button"
                    onMouseDown={(e) => {
                      e.preventDefault();
                      if (font === "Default") {
                        editor.chain().focus().unsetFontFamily().run();
                      } else {
                        editor.chain().focus().setFontFamily(font).run();
                      }
                      setOpenDropdown(null);
                    }}
                    style={{ fontFamily: font === "Default" ? undefined : font }}
                    className={dropdownItemCls}
                  >
                    {font}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* ── Font Size ───────────────────────────────────────────────────── */}
          <div className="relative shrink-0">
            <button
              type="button"
              onMouseDown={(e) => {
                e.preventDefault();
                toggleDropdown("fontSize");
              }}
              title="Font Size"
              className="flex items-center gap-1 px-2 py-1 text-[13px] font-medium rounded transition-colors text-muted-foreground hover:bg-muted dark:hover:bg-white/10 hover:text-foreground dark:hover:text-white"
            >
              16
              <ChevronDown
                className={cn(
                  "w-3 h-3 transition-transform duration-150",
                  openDropdown === "fontSize" && "rotate-180"
                )}
              />
            </button>
            {openDropdown === "fontSize" && (
              <div
                className={cn(dropdownCls, "min-w-[80px] max-h-[200px] overflow-y-auto custom-scrollbar")}
                onMouseDown={(e) => e.preventDefault()}
              >
                {FONT_SIZES.map((size) => (
                  <button
                    key={size}
                    type="button"
                    onMouseDown={(e) => {
                      e.preventDefault();
                      editor.chain().focus().setFontSize(`${size}px`).run();
                      setOpenDropdown(null);
                    }}
                    className={dropdownItemCls}
                  >
                    {size}
                  </button>
                ))}
              </div>
            )}
          </div>

          <ToolbarDivider />

          {/* ── Text Color ──────────────────────────────────────────────────── */}
          <div className="relative shrink-0">
            <button
              type="button"
              onMouseDown={(e) => {
                e.preventDefault();
                toggleDropdown("textColor");
              }}
              title="Text Color"
              className="flex items-center gap-0.5 p-1.5 rounded transition-colors text-muted-foreground hover:bg-muted dark:hover:bg-white/10 hover:text-foreground dark:hover:text-white"
            >
              <Type className="w-4 h-4" />
              <ChevronDown
                className={cn(
                  "w-3 h-3 transition-transform duration-150",
                  openDropdown === "textColor" && "rotate-180"
                )}
              />
            </button>
            {openDropdown === "textColor" && (
              <div
                className="absolute top-full left-0 mt-1 z-50 bg-white dark:bg-[#232323] border border-border dark:border-white/10 rounded-lg shadow-xl p-4 min-w-[180px]"
                onMouseDown={(e) => e.preventDefault()}
              >
                <p className="text-[10px] font-semibold text-muted-foreground mb-2 uppercase tracking-wider">
                  Text Color
                </p>
                <div className="grid grid-cols-6 gap-1.5">
                  {TEXT_COLORS.map((color) => (
                    <button
                      key={color}
                      type="button"
                      title={color}
                      onMouseDown={(e) => {
                        e.preventDefault();
                        editor.chain().focus().setColor(color).run();
                        setOpenDropdown(null);
                      }}
                      className="w-6 h-6 rounded-full border border-border/50 dark:border-white/20 hover:scale-125 transition-transform shadow-sm"
                      style={{ backgroundColor: color, outline: color === "#ffffff" ? "1px solid #e5e7eb" : undefined }}
                    />
                  ))}
                </div>
                <button
                  type="button"
                  onMouseDown={(e) => {
                    e.preventDefault();
                    editor.chain().focus().unsetColor().run();
                    setOpenDropdown(null);
                  }}
                  className="mt-2 w-full text-[11px] text-muted-foreground hover:text-foreground dark:hover:text-white px-1 py-0.5 rounded hover:bg-muted dark:hover:bg-white/5 transition-colors text-left"
                >
                  Remove color
                </button>
              </div>
            )}
          </div>

          {/* ── Highlight / Background Color ─────────────────────────────────── */}
          <div className="relative shrink-0">
            <button
              type="button"
              onMouseDown={(e) => {
                e.preventDefault();
                toggleDropdown("highlight");
              }}
              title="Highlight Color"
              className="flex items-center gap-0.5 p-1.5 rounded transition-colors text-muted-foreground hover:bg-muted dark:hover:bg-white/10 hover:text-foreground dark:hover:text-white"
            >
              <Highlighter className="w-4 h-4" />
              <ChevronDown
                className={cn(
                  "w-3 h-3 transition-transform duration-150",
                  openDropdown === "highlight" && "rotate-180"
                )}
              />
            </button>
            {openDropdown === "highlight" && (
              <div
                className="absolute top-full left-0 mt-1 z-50 bg-white dark:bg-[#232323] border border-border dark:border-white/10 rounded-lg shadow-xl p-4 min-w-[180px]"
                onMouseDown={(e) => e.preventDefault()}
              >
                <p className="text-[10px] font-semibold text-muted-foreground mb-2 uppercase tracking-wider">
                  Highlight
                </p>
                <div className="grid grid-cols-5 gap-1.5">
                  {HIGHLIGHT_COLORS.map((color) => (
                    <button
                      key={color}
                      type="button"
                      title={color === "transparent" ? "None" : color}
                      onMouseDown={(e) => {
                        e.preventDefault();
                        if (color === "transparent") {
                          editor.chain().focus().unsetBackgroundColor().run();
                        } else {
                          editor.chain().focus().setBackgroundColor(color).run();
                        }
                        setOpenDropdown(null);
                      }}
                      className={cn(
                        "w-6 h-6 rounded border border-border/50 dark:border-white/20 hover:scale-125 transition-transform shadow-sm",
                        color === "transparent" && "flex items-center justify-center text-muted-foreground text-[10px]"
                      )}
                      style={{ backgroundColor: color === "transparent" ? undefined : color }}
                    >
                      {color === "transparent" && "✕"}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          <ToolbarDivider />

          {/* ── Alignment ───────────────────────────────────────────────────── */}
          <TBtn
            onClick={() => editor.chain().focus().setTextAlign("left").run()}
            isActive={es?.isAlignLeft}
            title="Align Left"
          >
            <AlignLeft className="w-4 h-4" />
          </TBtn>
          <TBtn
            onClick={() => editor.chain().focus().setTextAlign("center").run()}
            isActive={es?.isAlignCenter}
            title="Align Center"
          >
            <AlignCenter className="w-4 h-4" />
          </TBtn>
          <TBtn
            onClick={() => editor.chain().focus().setTextAlign("right").run()}
            isActive={es?.isAlignRight}
            title="Align Right"
          >
            <AlignRight className="w-4 h-4" />
          </TBtn>

          <ToolbarDivider />

          {/* ── File Upload (child component) ────────────────────────────────── */}
          <FileUploadButton onFilesAdd={onFilesAdd} />

          {/* ── Link ────────────────────────────────────────────────────────── */}
          <div className="relative shrink-0">
            <TBtn
              isActive={es?.isLink || openDropdown === "link"}
              title={es?.isLink ? "Remove Link" : "Insert Link"}
              onClick={() => {
                if (es?.isLink) {
                  editor.chain().focus().unsetLink().run();
                } else {
                  setLinkInput("");
                  toggleDropdown("link");
                }
              }}
            >
              <LinkIcon className="w-4 h-4" />
            </TBtn>
            {openDropdown === "link" && (
              <div
                className="absolute top-full right-0 mt-1 z-50 bg-white dark:bg-[#232323] border border-border dark:border-white/10 rounded-lg shadow-xl p-2.5 min-w-[240px]"
                onMouseDown={(e) => e.preventDefault()}
              >
                <p className="text-[11px] font-semibold text-muted-foreground mb-1.5">
                  Insert Link
                </p>
                <div className="flex gap-1.5">
                  <input
                    type="text"
                    value={linkInput}
                    onChange={(e) => setLinkInput(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") handleSaveLink();
                      if (e.key === "Escape") setOpenDropdown(null);
                    }}
                    placeholder="https://example.com"
                    autoFocus
                    className="flex-1 text-xs px-2 py-1.5 rounded bg-muted dark:bg-white/5 border border-border dark:border-white/10 text-foreground dark:text-white placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-blue-500/50"
                  />
                  <button
                    type="button"
                    onMouseDown={(e) => {
                      e.preventDefault();
                      handleSaveLink();
                    }}
                    className="px-3 py-1 text-xs font-semibold bg-blue-500 hover:bg-blue-600 text-white rounded transition-colors"
                  >
                    Add
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* ── Horizontal Rule ─────────────────────────────────────────────── */}
          <TBtn
            onClick={() => editor.chain().focus().setHorizontalRule().run()}
            title="Horizontal Rule"
          >
            <Minus className="w-4 h-4" />
          </TBtn>

          <ToolbarDivider />

          {/* ── Eraser — clears ALL formatting (marks + block nodes) ─────────── */}
          <TBtn onClick={handleEraser} title="Clear All Formatting">
            <Eraser className="w-4 h-4" />
          </TBtn>

          {/* ── Undo ────────────────────────────────────────────────────────── */}
          <TBtn
            onClick={() => editor.chain().focus().undo().run()}
            disabled={!es?.canUndo}
            title="Undo (Ctrl+Z)"
          >
            <Undo className="w-4 h-4" />
          </TBtn>

          {/* ── Redo ────────────────────────────────────────────────────────── */}
          <TBtn
            onClick={() => editor.chain().focus().redo().run()}
            disabled={!es?.canRedo}
            title="Redo (Ctrl+Shift+Z)"
          >
            <Redo className="w-4 h-4" />
          </TBtn>
        </div>
      )}
    </div>
  );
};
