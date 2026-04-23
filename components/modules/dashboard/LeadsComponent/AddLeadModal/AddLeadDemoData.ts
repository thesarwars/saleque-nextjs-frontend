export const statusOptions = [
    { label: "Qualified", value: "Qualified" },
    { label: "Hot", value: "Hot" },
    { label: "Warm", value: "Warm" },
    { label: "Cold", value: "Cold" },
];

export const sourceOptions = [
    { label: "Webinar", value: "Webinar" },
    { label: "Website", value: "Website" },
    { label: "Referral", value: "Referral" },
    { label: "LinkedIn", value: "LinkedIn" },
    { label: "Ad Campaign", value: "Ad Campaign" },
];

export const defaultTags = [
    { label: "Tag 1", value: "Tag 1" },
    { label: "Tag 2", value: "Tag 2" },
    { label: "Tag 3", value: "Tag 3" },
    { label: "Tag 4", value: "Tag 4" },
    { label: "Tag 5", value: "Tag 5" },
    { label: "Tag 6", value: "Tag 6" },
    { label: "Tag 7", value: "Tag 7" },
    { label: "Tag 8", value: "Tag 8" },
];

export type TCustomFieldType = 'text' | 'number' | 'date' | 'boolean' | 'select';

export type TCustomField = {
    id: string;
    name: string;
    type: TCustomFieldType;
    isRequired: boolean;
    options?: { label: string, value: string }[];
};

export const customFieldsDemoData: TCustomField[] = [
    { id: "cf1", name: "Industry", type: "select", isRequired: true, options: [{ label: "Tech", value: "tech" }, { label: "Finance", value: "finance" }] },
    { id: "cf2", name: "Budget Range", type: "number", isRequired: false },
    { id: "cf3", name: "Project Start Date", type: "date", isRequired: false },
    { id: "cf4", name: "Is Decision Maker", type: "boolean", isRequired: false },
    { id: "cf5", name: "Preferred Contact Method", type: "text", isRequired: false },
    { id: "cf6", name: "Last Interaction", type: "date", isRequired: false },
    { id: "cf7", name: "Secondary Email", type: "text", isRequired: false },
    { id: "cf8", name: "LinkedIn Profile", type: "text", isRequired: false },
    { id: "cf9", name: "Company Size", type: "number", isRequired: false },
    { id: "cf10", name: "Service Required", type: "select", isRequired: false, options: [{ label: "Audit", value: "audit" }, { label: "Consulting", value: "consulting" }] },
];
