/** API (snake_case) shape returned by GET /get-started/state */
export interface MilestoneApiResponse {
  key: string;
  title: string;
  description: string;
  completed: boolean;
  soft: boolean;
}

export interface GetStartedStateApiResponse {
  milestones: MilestoneApiResponse[];
  completed_count: number;
  total: number;
  percent: number;
}

/** UI (camelCase) shapes */
export interface Milestone {
  key: string;
  title: string;
  description: string;
  completed: boolean;
  /** soft=true means the milestone is auto-completed (e.g. calendar) but not user-actionable in MVP */
  soft: boolean;
}

export interface GetStartedState {
  milestones: Milestone[];
  completedCount: number;
  total: number;
  percent: number;
}

export function toMilestoneUI(m: MilestoneApiResponse): Milestone {
  return {
    key: m.key,
    title: m.title,
    description: m.description,
    completed: m.completed,
    soft: m.soft,
  };
}

export function toGetStartedStateUI(raw: GetStartedStateApiResponse): GetStartedState {
  return {
    milestones: raw.milestones.map(toMilestoneUI),
    completedCount: raw.completed_count,
    total: raw.total,
    percent: raw.percent,
  };
}
