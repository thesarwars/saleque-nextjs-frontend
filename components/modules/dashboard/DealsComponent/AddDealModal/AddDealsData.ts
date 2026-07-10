export const priorityOptions = [
    { label: "High", value: "High" },
    { label: "Medium", value: "Medium" },
    { label: "Low", value: "Low" },
];

export const leadSourceOptions = [
    { label: "Webinar", value: "Webinar" },
    { label: "Website", value: "Website" },
    { label: "Referral", value: "Referral" },
    { label: "LinkedIn", value: "LinkedIn" },
    { label: "Cold Call", value: "Cold Call" },
];

export type TCustomFieldType = 'text' | 'number' | 'date' | 'boolean' | 'select';

export type TCustomField = {
    id: string;
    name: string;
    type: TCustomFieldType;
    isRequired: boolean;
    options?: { label: string, value: string }[];
};
