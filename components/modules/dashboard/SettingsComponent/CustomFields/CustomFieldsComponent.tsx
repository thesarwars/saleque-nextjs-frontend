"use client";

import React, { useState, useCallback } from "react";
import { FieldValues } from "react-hook-form";
import { initialCustomFields, FIELD_TYPES, TCustomField } from "./CustomFieldsDemoData";
import CustomFieldsManagement from "./CustomFieldsManagement";
import CustomFieldCard from "./CustomFieldCard";
import FieldTypeCard from "./FieldTypeCard";
import AddFieldModal from "./AddFieldModal";
import EditCustomFieldCardModal from "./EditCustomFieldCardModal";
import DeleteConfirmationModal from "@/components/shared/CommonPageComponent/DeleteConfirmationModal";

const CustomFieldsComponent = () => {
  const [fields, setFields] = useState<TCustomField[]>(initialCustomFields);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [editingField, setEditingField] = useState<TCustomField | null>(null);
  const [deletingFieldId, setDeletingFieldId] = useState<string | null>(null);

  // --- Handlers ---

  const handleAddField = useCallback((data: FieldValues) => {
    const newField: TCustomField = {
      id: `cf-${Math.random().toString(36).substr(2, 9)}`,
      name: data.name,
      type: data.type,
      isRequired: data.isRequired,
    };
    setFields(prev => [...prev, newField]);
  }, []);

  const handleEditField = useCallback((field: TCustomField) => {
    setEditingField(field);
  }, []);

  const handleSaveEdit = useCallback((updatedField: TCustomField) => {
    setFields(prev => prev.map(f => f.id === updatedField.id ? updatedField : f));
    setEditingField(null);
  }, []);

  const handleDeleteClick = useCallback((id: string) => {
    setDeletingFieldId(id);
  }, []);

  const handleConfirmDelete = useCallback(() => {
    if (deletingFieldId) {
      setFields(prev => prev.filter(f => f.id !== deletingFieldId));
      setDeletingFieldId(null);
    }
  }, [deletingFieldId]);

  return (
    <div className="p-1">
      <CustomFieldsManagement onAddField={() => setIsAddModalOpen(true)} />

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 xl:gap-8 mb-10">
        {/* Left Column: Custom Fields List */}
        <div className="lg:col-span-12 xl:col-span-7">
          <div className="flex flex-col xl:h-[calc(100vh-280px)] xl:min-h-[550px] p-4 sm:p-6 rounded-3xl bg-white dark:bg-[#111110] border border-border dark:border-white/10 shadow-sm overflow-hidden">
            <h4 className="text-xl font-bold text-foreground dark:text-white mb-6">
              Custom Fields
            </h4>
            <div className="flex-1 overflow-y-auto pr-2 space-y-4 scrollbar-thin scrollbar-track-transparent scrollbar-thumb-muted dark:scrollbar-thumb-white/10">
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
                  <p className="text-muted-foreground font-medium">No custom fields yet.</p>
                </div>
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
      />

      <EditCustomFieldCardModal
        isOpen={!!editingField}
        onOpenChange={(open) => !open && setEditingField(null)}
        field={editingField}
        onSave={handleSaveEdit}
      />

      <DeleteConfirmationModal
        isOpen={!!deletingFieldId}
        onClose={() => setDeletingFieldId(null)}
        onConfirm={handleConfirmDelete}
        title="Delete Custom Field"
        message="Are you sure you want to delete this custom field? All data associated with this field will be permanently removed."
      />
    </div>
  );
};

export default CustomFieldsComponent;
