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

export type TCustomFieldType = 'text' | 'number' | 'date' | 'boolean' | 'select';

export type TCustomField = {
    id: string;
    name: string;
    type: TCustomFieldType;
    isRequired: boolean;
    options?: { label: string, value: string }[];
};
