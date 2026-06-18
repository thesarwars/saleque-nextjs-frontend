"use client";

/**
 * NoteComposer — TipTap rich-text editor with @-mention support.
 *
 * Sanitization strategy: the exported `sanitizeNoteHtml` helper (called by
 * AddActivityModal before submission) runs DOMPurify with a whitelist that
 * permits normal rich-text tags plus the <span data-type="mention"> chip.
 * DOMPurify is only invoked on the client (guarded by "use client" and a
 * typeof-window guard). SSR is prevented by `immediatelyRender: false` on the
 * TipTap editor, matching the existing useTipTapEditor pattern.
 *
 * Mention architecture:
 *   - The mention node stored `id` = email local-part (before "@").
 *   - Visual chip label = full_name when available, else the local-part.
 *   - Members are fetched once on mount from the active workspace and filtered
 *     client-side by the query string typed after "@".
 *   - `onMentionsChange` fires on every editor update with the deduped list of
 *     mention local-parts in the document.
 *   - The suggestion popup is rendered via ReactDOM.createPortal into
 *     document.body, positioned below the cursor rect (no tippy.js required).
 */

import React, {
  useCallback,
  useEffect,
  useImperativeHandle,
  useRef,
  useState,
} from "react";
import ReactDOM from "react-dom";
import { useEditor, EditorContent } from "@tiptap/react";
import type { Editor } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import Mention from "@tiptap/extension-mention";
import type {
  SuggestionKeyDownProps,
  SuggestionOptions,
  SuggestionProps,
} from "@tiptap/suggestion";
import DOMPurify from "dompurify";
import { getActiveWorkspaceId } from "@/lib/auth/userProfile";
import { listMembers } from "@/lib/workspace/api";
import type { MemberItem } from "@/lib/workspace/types";

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

interface SuggestionItem {
  /** Email local-part (before "@") — stored as the mention node id. */
  id: string;
  label: string;
}

interface MentionListProps {
  items: SuggestionItem[];
  command: (item: SuggestionItem) => void;
}

interface MentionListHandle {
  onKeyDown: (props: SuggestionKeyDownProps) => boolean;
}

export interface NoteComposerProps {
  value: string;
  onChange: (html: string) => void;
  /**
   * Fired on every editor update with the deduped list of @-mention
   * local-parts currently present in the document. The parent passes this
   * array as `mentions` in the createActivity payload.
   */
  onMentionsChange?: (localParts: string[]) => void;
  placeholder?: string;
  minHeight?: string;
  maxHeight?: string;
}

// ---------------------------------------------------------------------------
// DOMPurify sanitization helper (client-only, exported for AddActivityModal)
// ---------------------------------------------------------------------------

/**
 * Sanitize rich-text HTML before submission.
 *
 * Called in the submit handler only (not on every onChange) to avoid
 * unnecessary overhead. DOMPurify whitelists normal rich-text elements plus
 * the TipTap mention chip attributes (<span data-type="mention" …>).
 */
export function sanitizeNoteHtml(html: string): string {
  if (typeof window === "undefined") return html;
  return DOMPurify.sanitize(html, {
    ALLOWED_TAGS: [
      "p", "br", "strong", "em", "u", "s", "code", "pre",
      "h1", "h2", "h3", "h4", "h5", "h6",
      "ul", "ol", "li",
      "blockquote",
      "a",
      "span",
    ],
    ALLOWED_ATTR: [
      "href", "target", "rel",
      // TipTap Mention chip attributes
      "data-type", "data-id", "data-label",
      "class",
      // `title` carries the mentioned member's email for the hover tooltip.
      "title",
    ],
  });
}

// ---------------------------------------------------------------------------
// MentionList dropdown
// ---------------------------------------------------------------------------

const MentionList = React.forwardRef<MentionListHandle, MentionListProps>(
  function MentionList({ items, command }, ref) {
    const [selectedIndex, setSelectedIndex] = useState(0);

    useEffect(() => {
      setSelectedIndex(0);
    }, [items]);

    const selectItem = useCallback(
      (index: number) => {
        const item = items[index];
        if (item) command(item);
      },
      [items, command]
    );

    useImperativeHandle(ref, () => ({
      onKeyDown({ event }: SuggestionKeyDownProps) {
        if (event.key === "ArrowUp") {
          setSelectedIndex((i) => (i + items.length - 1) % Math.max(items.length, 1));
          return true;
        }
        if (event.key === "ArrowDown") {
          setSelectedIndex((i) => (i + 1) % Math.max(items.length, 1));
          return true;
        }
        if (event.key === "Enter") {
          selectItem(selectedIndex);
          return true;
        }
        return false;
      },
    }));

    if (items.length === 0) {
      return (
        <div className="bg-white dark:bg-[#1a1a1a] border border-slate-200 dark:border-white/10 rounded-xl shadow-lg p-2 text-xs text-slate-400 dark:text-white/40 min-w-[160px]">
          No members found
        </div>
      );
    }

    return (
      <div className="bg-white dark:bg-[#1a1a1a] border border-slate-200 dark:border-white/10 rounded-xl shadow-lg overflow-hidden min-w-[180px] max-w-[260px]">
        {items.map((item, index) => (
          <button
            key={item.id}
            type="button"
            onMouseDown={(e) => {
              e.preventDefault(); // keep editor focused so insert completes
              selectItem(index);
            }}
            className={[
              "w-full text-left px-3 py-2 text-sm flex items-center gap-2 transition-colors",
              index === selectedIndex
                ? "bg-slate-100 dark:bg-white/10 text-slate-900 dark:text-white"
                : "text-slate-700 dark:text-white/70 hover:bg-slate-50 dark:hover:bg-white/5",
            ].join(" ")}
          >
            <span className="w-6 h-6 rounded-full bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 flex items-center justify-center text-[10px] font-bold shrink-0 uppercase">
              {item.label.charAt(0)}
            </span>
            <span className="truncate">{item.label}</span>
          </button>
        ))}
      </div>
    );
  }
);

// ---------------------------------------------------------------------------
// Portal popup — positions the MentionList below the caret
// ---------------------------------------------------------------------------

interface PopupState {
  rect: DOMRect;
  items: SuggestionItem[];
  command: (item: SuggestionItem) => void;
}

interface MentionPopupProps {
  state: PopupState | null;
  // React 19: useRef<T | null> produces RefObject<T | null>; we accept that shape.
  listRef: React.RefObject<MentionListHandle | null>;
}

const MentionPopup: React.FC<MentionPopupProps> = ({ state, listRef }) => {
  if (!state || typeof document === "undefined") return null;

  const top = state.rect.bottom + window.scrollY + 4;
  const left = state.rect.left + window.scrollX;

  return ReactDOM.createPortal(
    <div
      // `pointerEvents: auto` is required: the composer is often rendered inside
      // a Radix modal Dialog (Add Activity), which sets `pointer-events: none`
      // on <body> while open. This popup is portaled to <body>, so without
      // re-enabling pointer events here the member list shows but clicks on it
      // are swallowed and the mention never inserts.
      style={{ position: "absolute", top, left, zIndex: 9999, pointerEvents: "auto" }}
      // Stop the pointerdown from reaching Radix's DismissableLayer (which would
      // treat it as an outside click) and keep the editor focused so the insert
      // completes.
      onMouseDown={(e) => e.preventDefault()}
      onPointerDownCapture={(e) => e.stopPropagation()}
    >
      <MentionList
        ref={listRef}
        items={state.items}
        command={state.command}
      />
    </div>,
    document.body
  );
};

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

type TipTapNode = {
  type?: string;
  attrs?: Record<string, unknown>;
  content?: TipTapNode[];
};

function extractMentionLocalParts(editor: Editor | null): string[] {
  if (!editor) return [];
  const json = editor.getJSON() as TipTapNode;
  const ids: string[] = [];

  function walk(node: TipTapNode) {
    if (node.type === "mention" && node.attrs) {
      const id = node.attrs["id"];
      if (typeof id === "string" && id) ids.push(id);
    }
    if (Array.isArray(node.content)) {
      for (const child of node.content) walk(child);
    }
  }
  walk(json);
  return Array.from(new Set(ids));
}

// ---------------------------------------------------------------------------
// NoteComposer
// ---------------------------------------------------------------------------

export const NoteComposer: React.FC<NoteComposerProps> = ({
  value,
  onChange,
  onMentionsChange,
  placeholder = "Write a note… type @ to mention a team member",
  minHeight = "120px",
  maxHeight = "300px",
}) => {
  const membersRef = useRef<MemberItem[]>([]);
  const [popupState, setPopupState] = useState<PopupState | null>(null);
  const listRef = useRef<MentionListHandle | null>(null);

  // Stable refs so the suggestion render closure never goes stale
  const popupStateSetterRef = useRef(setPopupState);
  const listRefRef = useRef(listRef);
  useEffect(() => {
    popupStateSetterRef.current = setPopupState;
  });
  useEffect(() => {
    listRefRef.current = listRef;
  });

  // Fetch workspace members once
  useEffect(() => {
    const workspaceId = getActiveWorkspaceId();
    if (!workspaceId) return;
    listMembers(workspaceId)
      .then((res) => {
        membersRef.current = res.members;
      })
      .catch(() => {
        // Non-fatal — picker shows empty list
      });
  }, []);

  // Inject placeholder CSS once into the document head
  useEffect(() => {
    const styleId = "note-composer-placeholder-css";
    if (document.getElementById(styleId)) return;
    const style = document.createElement("style");
    style.id = styleId;
    style.textContent = `
      .note-composer-wrap .ProseMirror > p:first-child:only-child:empty::before {
        content: attr(data-placeholder);
        color: #94a3b8;
        pointer-events: none;
        float: left;
        height: 0;
      }
      .dark .note-composer-wrap .ProseMirror > p:first-child:only-child:empty::before {
        color: rgba(255,255,255,0.3);
      }
    `;
    document.head.appendChild(style);
  }, []);

  // Build suggestion config with stable-ref closures
  const suggestionConfig: Partial<SuggestionOptions<SuggestionItem>> = {
    items({ query }: { query: string }) {
      const q = query.toLowerCase();
      return membersRef.current
        .filter((m) => {
          const name = (m.full_name || "").toLowerCase();
          const email = (m.email || "").toLowerCase();
          return name.includes(q) || email.includes(q);
        })
        .slice(0, 8)
        .map((m): SuggestionItem => ({
          id: m.email.split("@")[0],
          label: m.full_name || m.email.split("@")[0],
        }));
    },

    render() {
      return {
        onStart(props: SuggestionProps<SuggestionItem>) {
          if (!props.clientRect) return;
          const rect = props.clientRect();
          if (!rect) return;
          popupStateSetterRef.current({
            rect,
            items: props.items,
            command: props.command,
          });
        },

        onUpdate(props: SuggestionProps<SuggestionItem>) {
          if (!props.clientRect) return;
          const rect = props.clientRect();
          if (!rect) return;
          popupStateSetterRef.current({
            rect,
            items: props.items,
            command: props.command,
          });
        },

        onKeyDown(keyProps: SuggestionKeyDownProps) {
          if (keyProps.event.key === "Escape") {
            popupStateSetterRef.current(null);
            return true;
          }
          return listRefRef.current.current?.onKeyDown(keyProps) ?? false;
        },

        onExit() {
          popupStateSetterRef.current(null);
        },
      };
    },
  };

  const editor = useEditor({
    extensions: [
      StarterKit,
      Mention.configure({
        HTMLAttributes: {
          class:
            "mention-chip inline-flex items-center bg-blue-50 dark:bg-blue-900/20 text-blue-700 dark:text-blue-300 rounded px-1 font-medium text-[0.9em] cursor-default select-none",
        },
        // backend resolves @local-part tokens from the body via regex:
        // _resolve_mentions scans the body for `@([\w.\-]+)` and matches
        // each token against email.split("@")[0]. The serialized text/HTML
        // that reaches the backend MUST contain `@<local-part>` (e.g. @jdoe),
        // NOT the friendly label (e.g. "John Doe") which would make the regex
        // capture only the first word. renderText/renderHTML enforce this.
        renderText({ node }: { node: { attrs: Record<string, unknown> } }) {
          // Produces `@jdoe` in plain-text serialization (used in getHTML text nodes).
          return `@${node.attrs.id as string}`;
        },
        renderHTML({ node }: { node: { attrs: Record<string, unknown> } }) {
          // The span's text content is `@<local-part>` so the backend regex
          // captures the full local-part. data-label preserves the friendly
          // name for any future display/hydration logic.
          return [
            "span",
            {
              "data-type": "mention",
              "data-id": node.attrs.id as string,
              "data-label": node.attrs.label as string,
              class:
                "mention-chip inline-flex items-center bg-blue-50 dark:bg-blue-900/20 text-blue-700 dark:text-blue-300 rounded px-1 font-medium text-[0.9em] cursor-default select-none",
            },
            `@${node.attrs.id as string}`,
          ];
        },
        suggestion: suggestionConfig,
      }),
    ],
    content: value || "",
    immediatelyRender: false,
    editorProps: {
      attributes: {
        class:
          "focus:outline-none overflow-y-auto p-3 w-full break-words " +
          "[&_ul]:list-disc [&_ul]:ml-6 [&_ol]:list-decimal [&_ol]:ml-6 " +
          "[&_p]:mb-1 text-sm text-slate-900 dark:text-white",
        style: `min-height: ${minHeight}; max-height: ${maxHeight}; word-break: break-word; overflow-wrap: break-word; white-space: pre-wrap; max-width: 100%;`,
        "data-placeholder": placeholder,
      },
    },
    onUpdate({ editor: ed }) {
      const html = ed.getHTML();
      onChange(html);
      if (onMentionsChange) {
        onMentionsChange(extractMentionLocalParts(ed));
      }
    },
  });

  return (
    <>
      <div className="note-composer-wrap w-full border border-slate-200 dark:border-white/10 rounded-xl bg-slate-50 dark:bg-white/5 focus-within:ring-1 focus-within:ring-blue-500/30 transition-all overflow-hidden">
        <EditorContent editor={editor} className="p-0!" />
      </div>
      <MentionPopup state={popupState} listRef={listRef} />
    </>
  );
};

export default NoteComposer;
