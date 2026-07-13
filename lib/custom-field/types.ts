export interface CustomFieldApiResponse {
  id: string;
  workspace_id: string;
  name: string;
  field_type: "text" | "number" | "boolean" | "date" | "single_select" | "multi_select";
  is_required: boolean;
  applies_to: string[];
  // backend stores select options as { choices: [...] }; older data may be a flat array
  options: string[] | { choices?: string[] } | null;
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
  field_type?: CustomFieldApiResponse["field_type"];
  is_required?: boolean;
  applies_to?: string[];
  options?: string[];
  // Opt-in to nulling existing values when removing a select option (backend
  // returns 409 without it). See STORY-040.
  confirm_option_removal?: boolean;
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

function normalizeOptions(o: CustomFieldApiResponse["options"]): string[] | null {
  if (!o) return null;
  if (Array.isArray(o)) return o;
  if (Array.isArray(o.choices)) return o.choices;
  return null;
}

export function toCustomFieldUI(r: CustomFieldApiResponse): CustomField {
  return {
    id: r.id,
    name: r.name,
    fieldType: r.field_type,
    isRequired: r.is_required,
    appliesTo: r.applies_to,
    options: normalizeOptions(r.options),
    position: r.position,
  };
}
