export type TCustomFieldType = 'text' | 'number' | 'date' | 'boolean' | 'single-select' | 'multi-select';

export interface TOption {
  label: string;
  value: string;
}

export interface TCustomField {
  id: string;
  name: string;
  type: TCustomFieldType;
  isRequired: boolean;
  options?: TOption[];
  /** Record types this field applies to — "lead" | "account" | "deal" | "task". */
  appliesTo: string[];
}

export interface TAppliesToOption {
  label: string;
  value: string;
}

export const APPLIES_TO_OPTIONS: TAppliesToOption[] = [
  { label: "Lead", value: "lead" },
  { label: "Account", value: "account" },
  { label: "Deal", value: "deal" },
  { label: "Task", value: "task" },
];

export interface TFieldType {
  type: TCustomFieldType;
  label: string;
  description: string;
  icon: string;
}

export const FIELD_TYPES: TFieldType[] = [
  {
    type: 'text',
    label: 'Text',
    description: 'Single or multi-line text input',
    icon: 'T',
  },
  {
    type: 'number',
    label: 'Number',
    description: 'Numeric values only',
    icon: 'N',
  },
  {
    type: 'date',
    label: 'Date',
    description: 'Date picker with calendar',
    icon: 'D',
  },
  {
    type: 'boolean',
    label: 'Boolean',
    description: 'True/False toggle switch',
    icon: 'B',
  },
  {
    type: 'single-select',
    label: 'Single Select',
    description: 'Dropdown with single selection',
    icon: 'S',
  },
  {
    type: 'multi-select',
    label: 'Multi Select',
    description: 'Multiple selection options',
    icon: 'M',
  },
];
