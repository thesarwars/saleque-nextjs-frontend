export interface PipelineStatus {
  id: string;
  name: string;
  color: string;
  order: number;
  isDefault?: boolean;
}

export interface Pipeline {
  id: string;
  name: string;
  statuses: PipelineStatus[];
}

export const DEAL_PIPELINES: Pipeline[] = [
  {
    id: "deal-default",
    name: "Default Pipelines",
    statuses: [
      { id: "s1", name: "New", color: "#10B981", order: 1, isDefault: true },
      { id: "s2", name: "Cold", color: "#3B82F6", order: 2, isDefault: true },
      { id: "s3", name: "Warm", color: "#F59E0B", order: 3, isDefault: true },
      { id: "s4", name: "Hot", color: "#EF4444", order: 4, isDefault: true },
      { id: "s5", name: "Converted", color: "#3B82F6", order: 5, isDefault: true },
      { id: "s6", name: "Disqualified", color: "#3B82F6", order: 6, isDefault: true },
    ],
  },
  {
    id: "deal-custom-1",
    name: "2nd pipeline",
    statuses: [
      { id: "s7", name: "Lead", color: "#10B981", order: 1 },
      { id: "s8", name: "Meeting", color: "#3B82F6", order: 2 },
      { id: "s9", name: "Closing", color: "#F59E0B", order: 3 },
    ],
  },
];

export const TASK_PIPELINES: Pipeline[] = [
  {
    id: "task-default",
    name: "Default Pipelines",
    statuses: [
      { id: "t1", name: "To Do", color: "#94A3B8", order: 1, isDefault: true },
      { id: "t2", name: "In Progress", color: "#3B82F6", order: 2, isDefault: true },
      { id: "t3", name: "Testing", color: "#F59E0B", order: 3, isDefault: true },
      { id: "t4", name: "Done", color: "#10B981", order: 4, isDefault: true },
    ],
  },
];
