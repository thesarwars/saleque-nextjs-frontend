import { Activity, Insight, Action } from "../../../shared/CommonPageDetailsComponent/types";

export interface TaskStage {
  id: string;
  name: string;
  color: string;
  order: number;
}

export interface Task {
  id: string;
  name: string;
  description: string;
  assignee: {
    name: string;
    image: string;
  };
  createdAt: string;
  dueDate: string;
  estimateTime: string;
  spentTime: string;
  status: TaskStage;
  priority: "High" | "Medium" | "Low";
  chips: string[];
  // Extended fields
  aiInsights?: Insight[];
  aiSuggestedActions?: Action[];
  activityTimeline?: Activity[];
}

export const taskStages: TaskStage[] = [
  { id: "high", name: "High", color: "#FF5E15", order: 1 },
  { id: "medium", name: "Medium", color: "#F59E0B", order: 2 },
  { id: "low", name: "Low", color: "#10B981", order: 3 },
];

export const tasksData: Task[] = [
  {
    id: "1",
    name: "Enterprise License Upgrade",
    description: "Finalize the license upgrade for TechCorp Inc. and review the contract details.",
    assignee: {
      name: "David Thompson",
      image: "/assets/avatar.jpeg",
    },
    createdAt: "01 Jan, 2025",
    dueDate: "15 Jan, 2025",
    estimateTime: "04:00:00",
    spentTime: "01:30:00",
    status: taskStages[0], // High
    priority: "High",
    chips: ["High", "Contract", "Critical"],
  },
  {
    id: "2",
    name: "Quick Security Review",
    description: "Perform a quick security audit on the new authentication module.",
    assignee: {
      name: "David Thompson",
      image: "/assets/avatar.jpeg",
    },
    createdAt: "02 Jan, 2025",
    dueDate: "05 Jan, 2025",
    estimateTime: "02:00:00",
    spentTime: "00:00:00",
    status: taskStages[1], // Medium
    priority: "Medium",
    chips: ["Medium", "Security"],
  },
  {
    id: "3",
    name: "Update Documentation",
    description: "Update the API documentation with the latest endpoint changes.",
    assignee: {
      name: "David Thompson",
      image: "/assets/avatar.jpeg",
    },
    createdAt: "03 Jan, 2025",
    dueDate: "10 Jan, 2025",
    estimateTime: "01:00:00",
    spentTime: "00:00:00",
    status: taskStages[2], // Low
    priority: "Low",
    chips: ["Low", "Documentation"],
  },
];
