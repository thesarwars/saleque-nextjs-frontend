export const stageOptions = [
    { label: "Discovery", value: "Discovery" },
    { label: "Qualification", value: "Qualification" },
    { label: "Proposal", value: "Proposal" },
    { label: "Negotiation", value: "Negotiation" },
    { label: "Closed Won", value: "Closed Won" },
    { label: "Closed Lost", value: "Closed Lost" },
];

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

export const customFieldsDemoData: TCustomField[] = [
    { id: "cf1", name: "Industry", type: "select", isRequired: true, options: [{ label: "Tech", value: "tech" }, { label: "Finance", value: "finance" }, { label: "Manufacturing", value: "manufacturing" }] },
    { id: "cf2", name: "Actual Amount", type: "number", isRequired: false },
    { id: "cf3", name: "Project Start Date", type: "date", isRequired: false },
    { id: "cf4", name: "Contract Signed", type: "boolean", isRequired: false },
    { id: "cf5", name: "Technical Requirements", type: "text", isRequired: false },
    { id: "cf6", name: "Competitors", type: "text", isRequired: false },
    { id: "cf7", name: "Decision Timeline", type: "select", isRequired: false, options: [{ label: "Immediate", value: "immediate" }, { label: "1-3 Months", value: "1-3 months" }, { label: "6+ Months", value: "6+ months" }] },
];

export const defaultTags = [
    { label: "Enterprise", value: "Enterprise" },
    { label: "SMB", value: "SMB" },
    { label: "New Logo", value: "New Logo" },
    { label: "Expansion", value: "Expansion" },
    { label: "Urgent", value: "Urgent" },
];
