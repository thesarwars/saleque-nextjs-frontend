import type {
  CustomField,
  CustomFieldCreatePayload,
  CustomFieldUpdatePayload,
} from "@/lib/custom-field/types";
import type { TCustomField, TCustomFieldType, TOption } from "./CustomFieldsDemoData";

// Default selection for the applies_to record-type picker — the user can
// narrow this before creating the field.
export const DEFAULT_APPLIES_TO = ["lead", "account", "deal", "task"];

const API_TO_UI_TYPE: Record<CustomField["fieldType"], TCustomFieldType> = {
  text: "text",
  number: "number",
  date: "date",
  boolean: "boolean",
  single_select: "single-select",
  multi_select: "multi-select",
};

const UI_TO_API_TYPE: Record<TCustomFieldType, CustomField["fieldType"]> = {
  text: "text",
  number: "number",
  date: "date",
  boolean: "boolean",
  "single-select": "single_select",
  "multi-select": "multi_select",
};

const isSelect = (t: TCustomFieldType) => t === "single-select" || t === "multi-select";

export interface CustomFieldFormData {
  name: string;
  type: TCustomFieldType;
  isRequired: boolean;
  options?: TOption[];
  appliesTo: string[];
}

export function toTCustomField(cf: CustomField): TCustomField {
  return {
    id: cf.id,
    name: cf.name,
    type: API_TO_UI_TYPE[cf.fieldType] ?? "text",
    isRequired: cf.isRequired,
    options: cf.options ? cf.options.map((o) => ({ label: o, value: o })) : undefined,
    appliesTo: cf.appliesTo,
  };
}

export function toCreatePayload(data: CustomFieldFormData): CustomFieldCreatePayload {
  const needsOptions = isSelect(data.type);
  return {
    name: data.name.trim(),
    field_type: UI_TO_API_TYPE[data.type],
    is_required: data.isRequired,
    applies_to: data.appliesTo.length > 0 ? data.appliesTo : DEFAULT_APPLIES_TO,
    options: needsOptions ? (data.options ?? []).map((o) => o.label) : undefined,
  };
}

export function toUpdatePayload(field: TCustomField): CustomFieldUpdatePayload {
  const needsOptions = isSelect(field.type);
  return {
    name: field.name.trim(),
    is_required: field.isRequired,
    options: needsOptions ? (field.options ?? []).map((o) => o.label) : undefined,
    applies_to: field.appliesTo,
  };
}
