export interface TOption {
  label: string;
  value: string;
}

export interface TCustomField {
  id: string;
  name: string;
  type: "text" | "number" | "date" | "boolean" | "select";
  isRequired?: boolean;
  options?: TOption[];
}

export const industryOptions: TOption[] = [
  { label: "Finance", value: "Finance" },
  { label: "Education", value: "Education" },
  { label: "Marketing", value: "Marketing" },
  { label: "Technology", value: "Technology" },
  { label: "Manufacturing", value: "Manufacturing" },
  { label: "Healthcare", value: "Healthcare" },
  { label: "Retail", value: "Retail" },
  { label: "Real Estate", value: "Real Estate" },
  { label: "Other", value: "Other" },
];

export const regionOptions: TOption[] = [
  { label: "North America", value: "North America" },
  { label: "Europe", value: "Europe" },
  { label: "Asia Pacific", value: "Asia Pacific" },
  { label: "Latin America", value: "Latin America" },
  { label: "Middle East", value: "Middle East" },
  { label: "Africa", value: "Africa" },
];

export const statusOptions: TOption[] = [
  { label: "Champion", value: "Champion" },
  { label: "Strategic", value: "Strategic" },
  { label: "Growth", value: "Growth" },
  { label: "Seed", value: "Seed" },
];

export const marketSegmentOptions = [
  "Finance",
  "Education",
  "Enterprise",
  "Marketing",
  "Startup",
  "Manufacturing",
  "Technology",
  "SaaS",
  "eCommerce",
];

export const accountTagOptions = [
  "Tag 1",
  "Tag 2",
  "Tag 3",
  "Tag 4",
  "Tag 5",
  "Tag 6",
  "Tag 7",
  "Tag 8",
  "Tag 9",
  "Tag 10",
];

export const customFieldsDemoData: TCustomField[] = [
  { id: "annualRevenue", name: "Annual Revenue", type: "number" },
  { id: "taxId", name: "Tax ID", type: "text" },
  { id: "linkedin", name: "LinkedIn URL", type: "text" },
  { id: "foundedYear", name: "Founded Year", type: "number" },
  { id: "isPublic", name: "Public Company", type: "boolean" },
  { id: "leadSource", name: "Original Source", type: "select", options: regionOptions },
  { id: "lastMeeting", name: "Next Review Date", type: "date" },
];
