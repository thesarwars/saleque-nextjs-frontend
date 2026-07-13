"use client";

import React, { useCallback } from "react";

import { List, Pencil, Trash2 } from "lucide-react";
import { APPLIES_TO_OPTIONS, TCustomField } from "./CustomFieldsDemoData";
import { Can } from "@/components/shared/Can";

const APPLIES_TO_LABEL: Record<string, string> = Object.fromEntries(
  APPLIES_TO_OPTIONS.map((o) => [o.value, o.label])
);

interface CustomFieldCardProps {
  field: TCustomField;
  onEdit: (field: TCustomField) => void;
  onDelete: (fieldId: string) => void;
}

const CustomFieldCard = React.memo(({ field, onEdit, onDelete }: CustomFieldCardProps) => {
  const handleEdit = useCallback(() => {
    onEdit(field);
  }, [field, onEdit]);

  const handleDelete = useCallback(() => {
    onDelete(field.id);
  }, [field.id, onDelete]);

  return (
    <div className="group flex items-center gap-3 sm:gap-4 p-4 rounded-2xl bg-muted/20 dark:bg-white/5 border border-border dark:border-white/10 transition-all hover:bg-muted/30 dark:hover:bg-white/10 min-h-[80px]">
      <div className="flex items-center justify-center w-12 h-12 rounded-xl bg-background dark:bg-[#282827] border border-border dark:border-white/10 shrink-0 shadow-sm transition-transform group-hover:scale-105">
        <List size={20} className="text-muted-foreground" />
      </div>

      <div className="flex-1 min-w-0 flex flex-col gap-1.5 sm:flex-row sm:items-center sm:gap-3">
        <h4 className="text-sm font-semibold text-foreground dark:text-white truncate">
          {field.name}
        </h4>
        <div className="flex items-center gap-1.5 shrink-0 flex-wrap">
          <span className="px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider bg-muted dark:bg-white/10 text-muted-foreground whitespace-nowrap">
            {field.type}
          </span>
          {field.isRequired && (
            <span className="px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider bg-red-500/10 text-red-500 whitespace-nowrap">
              Required
            </span>
          )}
          {/* Which record types this field applies to. */}
          {field.appliesTo.map((kind) => (
            <span
              key={kind}
              className="px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider bg-blue-500/10 text-blue-600 dark:text-blue-400 whitespace-nowrap"
            >
              {APPLIES_TO_LABEL[kind] ?? kind}
            </span>
          ))}
        </div>
      </div>

      <Can perm="manage:custom_field:workspace">
        <div className="flex items-center gap-1 shrink-0 opacity-100 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity">
          <button
            onClick={handleEdit}
            className="p-2 text-muted-foreground hover:text-foreground dark:hover:text-white transition-colors"
            title="Edit"
          >
            <Pencil size={18} />
          </button>
          <button
            onClick={handleDelete}
            className="p-2 text-muted-foreground hover:text-red-500 transition-colors"
            title="Delete"
          >
            <Trash2 size={18} />
          </button>
        </div>
      </Can>
    </div>
  );
});

CustomFieldCard.displayName = "CustomFieldCard";

export default CustomFieldCard;
