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
}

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
