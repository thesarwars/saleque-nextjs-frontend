export const priorityOptions = [
    { label: "High", value: "High" },
    { label: "Medium", value: "Medium" },
    { label: "Low", value: "Low" },
];

export const defaultTaskTags = [
    { label: "Tag 1", value: "tag-1" },
    { label: "Tag 2", value: "tag-2" },
    { label: "Tag 3", value: "tag-3" },
    { label: "Tag 4", value: "tag-4" },
    { label: "Tag 5", value: "tag-5" },
    { label: "Tag 6", value: "tag-6" },
    { label: "Tag 7", value: "tag-7" },
    { label: "Tag 8", value: "tag-8" },
];

export type TCustomFieldType = 'text' | 'number' | 'date' | 'boolean' | 'select';

export type TCustomField = {
    id: string;
    name: string;
    type: TCustomFieldType;
    isRequired: boolean;
    options?: { label: string, value: string }[];
};
