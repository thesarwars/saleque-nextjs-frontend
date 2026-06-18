"use client";

import React, { useState, useCallback, useEffect } from "react";
import { Search } from "lucide-react";
import { toast } from "sonner";
import { FIELD_TYPES, TCustomField } from "./CustomFieldsDemoData";
import {
  listCustomFields,
  createCustomField,
  updateCustomField,
  deleteCustomField,
} from "@/lib/custom-field/api";
import type { CustomField } from "@/lib/custom-field/types";
import {
  toTCustomField,
  toCreatePayload,
  toUpdatePayload,
  CustomFieldFormData,
} from "./customFieldMapper";
import CustomFieldsManagement from "./CustomFieldsManagement";
import CustomFieldCard from "./CustomFieldCard";
import FieldTypeCard from "./FieldTypeCard";
import AddFieldModal from "./AddFieldModal";
import EditCustomFieldCardModal from "./EditCustomFieldCardModal";
import DeleteConfirmationModal from "@/components/shared/CommonPageComponent/DeleteConfirmationModal";

const PAGE_SIZE = 20;

const CustomFieldsComponent = () => {
  const [fields, setFields] = useState<TCustomField[]>([]);
  const [search, setSearch] = useState("");
  const [offset, setOffset] = useState(0);
  const [hasMore, setHasMore] = useState(false);
  const [loading, setLoading] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [editingField, setEditingField] = useState<TCustomField | null>(null);
  const [deletingFieldId, setDeletingFieldId] = useState<string | null>(null);

  // --- Data loading (GET + search + pagination) ---

  const fetchFields = useCallback(async (q: string, off: number, append: boolean) => {
    if (append) setLoadingMore(true);
    else setLoading(true);
    try {
      const res = await listCustomFields({
        search: q || undefined,
        limit: PAGE_SIZE,
        offset: off,
      });
      const mapped = res.items.map(toTCustomField);
      setFields((prev) => (append ? [...prev, ...mapped] : mapped));
      setHasMore(res.hasMore);
      setOffset(off);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to load custom fields");
    } finally {
      if (append) setLoadingMore(false);
      else setLoading(false);
    }
  }, []);

  // Debounced search + initial load
  useEffect(() => {
    const t = setTimeout(() => fetchFields(search, 0, false), 300);
    return () => clearTimeout(t);
  }, [search, fetchFields]);

  // Refetch from the first page when the active workspace changes (or on a
  // generic data-refresh signal), matching the app-wide useAsyncData pattern.
  useEffect(() => {
    const reload = () => fetchFields(search, 0, false);
    window.addEventListener("workspace-switched", reload);
    window.addEventListener("data-refresh", reload);
    return () => {
      window.removeEventListener("workspace-switched", reload);
      window.removeEventListener("data-refresh", reload);
    };
  }, [fetchFields, search]);

  const handleLoadMore = useCallback(() => {
    fetchFields(search, offset + PAGE_SIZE, true);
  }, [fetchFields, search, offset]);

  // --- Mutations (POST / PATCH / DELETE) ---

  const handleAddField = useCallback(async (data: CustomFieldFormData): Promise<boolean> => {
    setSaving(true);
    try {
      const created = await createCustomField(toCreatePayload(data));
      toast.success(`"${created.name}" created`);
      setFields((prev) => [toTCustomField(created), ...prev]);
      return true;
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to create field");
      return false;
    } finally {
      setSaving(false);
    }
  }, []);

  const handleEditField = useCallback((field: TCustomField) => {
    setEditingField(field);
  }, []);

  const handleSaveEdit = useCallback(async (updated: TCustomField): Promise<boolean> => {
    setSaving(true);
    try {
      const payload = toUpdatePayload(updated);
      let res: CustomField;
      try {
        res = await updateCustomField(updated.id, payload);
      } catch (err) {
        // Removing a select option needs explicit confirmation: the backend
        // 409s, then we re-send with confirm_option_removal to null the values.
        const msg = err instanceof Error ? err.message : "";
        if (!/confirm/i.test(msg)) throw err;
        const proceed = window.confirm(
          `${msg}\n\nExisting values using the removed option(s) will be cleared. Continue?`
        );
        if (!proceed) return false;
        res = await updateCustomField(updated.id, { ...payload, confirm_option_removal: true });
      }
      toast.success(`"${res.name}" updated`);
      const ui = toTCustomField(res);
      setFields((prev) => prev.map((f) => (f.id === ui.id ? ui : f)));
      setEditingField(null);
      return true;
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to update field");
      return false;
    } finally {
      setSaving(false);
    }
  }, []);

  const handleDeleteClick = useCallback((id: string) => {
    setDeletingFieldId(id);
  }, []);

  const handleConfirmDelete = useCallback(async () => {
    if (!deletingFieldId) return;
    setDeleting(true);
    try {
      await deleteCustomField(deletingFieldId);
      toast.success("Custom field deleted");
      setFields((prev) => prev.filter((f) => f.id !== deletingFieldId));
      setDeletingFieldId(null);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to delete field");
    } finally {
      setDeleting(false);
    }
  }, [deletingFieldId]);

  return (
    <div className="p-1">
      <CustomFieldsManagement onAddField={() => setIsAddModalOpen(true)} />

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 xl:gap-8 mb-10">
        {/* Left Column: Custom Fields List */}
        <div className="lg:col-span-12 xl:col-span-7">
          <div className="flex flex-col xl:h-[calc(100vh-280px)] xl:min-h-[550px] p-4 sm:p-6 rounded-3xl bg-white dark:bg-[#111110] border border-border dark:border-white/10 shadow-sm overflow-hidden">
            <div className="flex flex-col gap-4 mb-6">
              <h4 className="text-xl font-bold text-foreground dark:text-white">
                Custom Fields
              </h4>
              <div className="relative">
                <Search
                  size={18}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground"
                />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search custom fields..."
                  className="w-full h-11 pl-10 pr-4 bg-muted/20 dark:bg-white/5 border border-border dark:border-white/10 rounded-xl text-sm focus:outline-none focus:ring-1 focus:ring-[#f8a982]/50 transition-all"
                />
              </div>
            </div>
            <div className="flex-1 overflow-y-auto pr-2 space-y-4 scrollbar-thin scrollbar-track-transparent scrollbar-thumb-muted dark:scrollbar-thumb-white/10">
              {loading ? (
                <div className="text-center py-12">
                  <p className="text-muted-foreground font-medium">Loading custom fields...</p>
                </div>
              ) : (
                <>
                  {fields.map((field) => (
                    <CustomFieldCard
                      key={field.id}
                      field={field}
                      onEdit={handleEditField}
                      onDelete={handleDeleteClick}
                    />
                  ))}
                  {fields.length === 0 && (
                    <div className="text-center py-12 border-2 border-dashed border-border dark:border-white/10 rounded-2xl bg-muted/5">
                      <p className="text-muted-foreground font-medium">
                        {search ? "No custom fields match your search." : "No custom fields yet."}
                      </p>
                    </div>
                  )}
                  {hasMore && (
                    <div className="flex justify-center pt-2">
                      <button
                        onClick={handleLoadMore}
                        disabled={loadingMore}
                        className="px-6 h-10 rounded-xl text-sm font-semibold bg-muted/20 dark:bg-white/5 border border-border dark:border-white/10 text-foreground dark:text-white hover:bg-muted/30 dark:hover:bg-white/10 transition-all disabled:opacity-60"
                      >
                        {loadingMore ? "Loading..." : "Load more"}
                      </button>
                    </div>
                  )}
                </>
              )}
            </div>
          </div>
        </div>

        {/* Right Column: Field Types Guide */}
        <div className="lg:col-span-12 xl:col-span-5">
          <div className="flex flex-col xl:h-[calc(100vh-280px)] xl:min-h-[550px] p-4 sm:p-6 rounded-3xl bg-white dark:bg-[#111110] border border-border dark:border-white/10 shadow-sm overflow-hidden">
            <h4 className="text-xl font-bold text-foreground dark:text-white mb-6">
              Field Types Guide
            </h4>
            <div className="flex-1 overflow-y-auto pr-2 space-y-4 scrollbar-thin scrollbar-track-transparent scrollbar-thumb-muted dark:scrollbar-thumb-white/10">
              {FIELD_TYPES.map((type) => (
                <FieldTypeCard key={type.type} fieldType={type} />
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Modals */}
      <AddFieldModal
        isOpen={isAddModalOpen}
        onOpenChange={setIsAddModalOpen}
        onAdd={handleAddField}
        saving={saving}
      />

      <EditCustomFieldCardModal
        isOpen={!!editingField}
        onOpenChange={(open) => !open && setEditingField(null)}
        field={editingField}
        onSave={handleSaveEdit}
        saving={saving}
      />

      <DeleteConfirmationModal
        isOpen={!!deletingFieldId}
        onClose={() => setDeletingFieldId(null)}
        onConfirm={handleConfirmDelete}
        isLoading={deleting}
        title="Delete Custom Field"
        message="Are you sure you want to delete this custom field? All data associated with this field will be permanently removed."
      />
    </div>
  );
};

export default CustomFieldsComponent;
