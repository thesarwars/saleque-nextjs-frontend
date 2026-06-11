export type PipelineKind = "deal" | "task";

export interface PipelineStageApiResponse {
  id: string;
  pipeline_id: string;
  name: string;
  color: string | null;
  position: number;
  is_default: boolean;
  is_terminal: boolean;
  win: boolean;
}

export interface PipelineApiResponse {
  id: string;
  workspace_id: string;
  kind: PipelineKind;
  name: string;
  is_default: boolean;
  stages: PipelineStageApiResponse[];
}

/** UI shape consumed by the Pipelines settings components. */
export interface PipelineStatus {
  id: string;
  name: string;
  color: string;
  order: number;
  isDefault?: boolean;
  isTerminal?: boolean;
  win?: boolean;
}

export interface Pipeline {
  id: string;
  name: string;
  isDefault?: boolean;
  statuses: PipelineStatus[];
}

export function toPipelineUI(r: PipelineApiResponse): Pipeline {
  return {
    id: r.id,
    name: r.name,
    isDefault: r.is_default,
    statuses: [...r.stages]
      .sort((a, b) => a.position - b.position)
      .map((s, i) => ({
        id: s.id,
        name: s.name,
        color: s.color ?? "#3B82F6",
        order: i + 1,
        isDefault: s.is_default,
        isTerminal: s.is_terminal,
        win: s.win,
      })),
  };
}
