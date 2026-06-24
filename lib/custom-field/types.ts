export interface CustomFieldApiResponse {
  id: string;
  workspace_id: string;
  name: string;
  field_type: "text" | "number" | "boolean" | "date" | "select" | "multi_select" | "url";
  is_required: boolean;
  applies_to: string[];
  options: string[] | null;
  position: number;
}

export interface CustomField {
  id: string;
  name: string;
  fieldType: CustomFieldApiResponse["field_type"];
  isRequired: boolean;
  appliesTo: string[];
  options: string[] | null;
  position: number;
}

export interface CustomFieldListApiResponse {
  items: CustomFieldApiResponse[];
  total: number;
  has_more: boolean;
}

export interface CustomFieldList {
  items: CustomField[];
  total: number;
  hasMore: boolean;
}

export interface CustomFieldCreatePayload {
  name: string;
  field_type: CustomFieldApiResponse["field_type"];
  is_required?: boolean;
  applies_to: string[];
  options?: string[];
}

export interface CustomFieldUpdatePayload {
  name?: string;
  is_required?: boolean;
  options?: string[];
}

export interface CustomFieldValueApiResponse {
  field: CustomFieldApiResponse;
  value: unknown;
}

export interface CustomFieldValue {
  field: CustomField;
  value: unknown;
}

export function toCustomFieldValueUI(r: CustomFieldValueApiResponse): CustomFieldValue {
  return { field: toCustomFieldUI(r.field), value: r.value };
}

export function toCustomFieldUI(r: CustomFieldApiResponse): CustomField {
  return {
    id: r.id,
    name: r.name,
    fieldType: r.field_type,
    isRequired: r.is_required,
    appliesTo: r.applies_to,
    options: r.options,
    position: r.position,
  };
}
