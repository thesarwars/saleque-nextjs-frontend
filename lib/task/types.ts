import type { RecurrenceSpawnOn } from "@/lib/task/recurrence";

export type { RecurrenceSpawnOn };

// ─── Tag shape shared with the tasks module ──────────────────────────────────

export interface TaskTagApi {
  id: string;
  name: string;
  color?: string | null;
}

// ─── API response (snake_case — mirrors TaskOut from backend schemas.py) ─────

export interface TaskApiResponse {
  id: string;
  organization_id: string;
  workspace_id: string;
  owner_user_id: string;
  assignee_user_id: string | null;
  parent_kind: string | null;
  parent_id: string | null;
  name: string;
  description: string | null;
  priority: string;
  pipeline_id: string;
  stage_id: string;
  /** ISO datetime string */
  due_at: string | null;
  estimate_seconds: number | null;
  spent_seconds: number;
  /** ISO datetime string */
  completed_at: string | null;
  recurring_rule: string | null;
  /** EPIC-19 / STORY-073 — user-facing "off switch"; stops future spawns. */
  recurrence_enabled: boolean;
  recurrence_spawn_on: RecurrenceSpawnOn;
  /** ISO datetime string */
  created_at: string;
  /** ISO datetime string — used as the ETag value for If-Match */
  updated_at: string;
  /** ISO datetime string — start of the caller's running timer, null if none */
  running_timer_started_at: string | null;
  tags: TaskTagApi[];
}

export interface TaskListApiResponse {
  items: TaskApiResponse[];
  next_cursor: string | null;
  total: number;
}

// ─── UI type (camelCase — consumed by list/Kanban/detail pages) ──────────────

export interface Task {
  id: string;
  organizationId: string;
  workspaceId: string;
  ownerUserId: string;
  assigneeUserId: string | null;
  parentKind: string | null;
  parentId: string | null;
  name: string;
  description: string | null;
  priority: string;
  pipelineId: string;
  stageId: string;
  dueAt: string | null;
  estimateSeconds: number | null;
  spentSeconds: number;
  completedAt: string | null;
  recurringRule: string | null;
  /** EPIC-19 / STORY-073 — user-facing "off switch"; stops future spawns. */
  recurrenceEnabled: boolean;
  recurrenceSpawnOn: RecurrenceSpawnOn;
  /** Formatted display date derived from dueAt */
  dueDisplay: string;
  /** Formatted display date derived from updatedAt */
  lastUpdate: string;
  createdAt: string;
  updatedAt: string;
  /** ISO datetime string — start of the caller's running timer, null if none */
  runningTimerStartedAt: string | null;
  /** Tag names (display) */
  tags: string[];
  /** Tag ids (used for filtering by tag) */
  tagIds: string[];
}

function _fmtDate(ts: string | null): string {
  return ts
    ? new Date(ts).toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric",
      })
    : "";
}

/** Map a raw API response to the camelCase UI shape. */
export function toTaskUI(r: TaskApiResponse): Task {
  return {
    id: r.id,
    organizationId: r.organization_id,
    workspaceId: r.workspace_id,
    ownerUserId: r.owner_user_id,
    assigneeUserId: r.assignee_user_id,
    parentKind: r.parent_kind,
    parentId: r.parent_id,
    name: r.name,
    description: r.description,
    priority: r.priority,
    pipelineId: r.pipeline_id,
    stageId: r.stage_id,
    dueAt: r.due_at,
    estimateSeconds: r.estimate_seconds,
    spentSeconds: r.spent_seconds,
    completedAt: r.completed_at,
    recurringRule: r.recurring_rule,
    recurrenceEnabled: r.recurrence_enabled,
    recurrenceSpawnOn: r.recurrence_spawn_on,
    dueDisplay: _fmtDate(r.due_at),
    lastUpdate: _fmtDate(r.updated_at),
    createdAt: r.created_at,
    updatedAt: r.updated_at,
    runningTimerStartedAt: r.running_timer_started_at ?? null,
    tags: r.tags?.map((t) => t.name) ?? [],
    tagIds: r.tags?.map((t) => t.id) ?? [],
  };
}

// ─── Board types (mirrors BoardStageOut / BoardOut from backend schemas.py) ──

export interface BoardStage {
  id: string;
  name: string;
  color: string | null;
  tasks: Task[];
  nextCursor: string | null;
}

export interface Board {
  stages: BoardStage[];
}

export interface BoardStageApiResponse {
  id: string;
  name: string;
  color: string | null;
  tasks: TaskApiResponse[];
  next_cursor?: string | null;
}

export interface BoardApiResponse {
  stages: BoardStageApiResponse[];
}

export function toBoardUI(r: BoardApiResponse): Board {
  return {
    stages: r.stages.map((s) => ({
      id: s.id,
      name: s.name,
      color: s.color,
      tasks: s.tasks.map(toTaskUI),
      nextCursor: s.next_cursor ?? null,
    })),
  };
}

// ─── Create / Update payloads (snake_case — sent verbatim to the backend) ────

export interface TaskCreatePayload {
  pipeline_id: string;
  stage_id: string;
  name: string;
  priority?: string;
  assignee_user_id?: string | null;
  parent_kind?: string | null;
  parent_id?: string | null;
  description?: string | null;
  /** ISO datetime string */
  due_at?: string | null;
  estimate_seconds?: number | null;
  owner_user_id?: string | null;
  /** EPIC-19 / STORY-073 — recurrence. Omit for a one-off (non-recurring) task. */
  recurring_rule?: string | null;
  recurrence_enabled?: boolean;
  recurrence_spawn_on?: RecurrenceSpawnOn;
  /** {custom_field_id: value} map — required fields are enforced by the backend on create. */
  custom_fields?: Record<string, unknown>;
}

export interface TaskUpdatePayload {
  name?: string;
  pipeline_id?: string;
  stage_id?: string;
  priority?: string;
  assignee_user_id?: string | null;
  parent_kind?: string | null;
  parent_id?: string | null;
  description?: string | null;
  due_at?: string | null;
  estimate_seconds?: number | null;
  owner_user_id?: string | null;
  /** EPIC-19 / STORY-073 — recurrence. `recurrence_enabled: false` is the off switch. */
  recurring_rule?: string | null;
  recurrence_enabled?: boolean;
  recurrence_spawn_on?: RecurrenceSpawnOn;
}

// ─── Timer result shapes (mirror TimerStartOut / TimerStopOut) ───────────────

export interface AutoStopped {
  taskId: string;
  seconds: number;
  endedAt: string;
}

export interface TimerStartResult {
  taskId: string;
  startedAt: string;
  autoStopped: AutoStopped[];
}

export interface TimerStopResult {
  taskId: string;
  endedAt: string;
  seconds: number;
  totalSpentSeconds: number;
}

interface TimerStartApiResponse {
  task_id: string;
  started_at: string;
  auto_stopped: { task_id: string; seconds: number; ended_at: string }[];
}

interface TimerStopApiResponse {
  task_id: string;
  ended_at: string;
  seconds: number;
  total_spent_seconds: number;
}

export function toTimerStartUI(r: TimerStartApiResponse): TimerStartResult {
  return {
    taskId: r.task_id,
    startedAt: r.started_at,
    autoStopped: r.auto_stopped.map((a) => ({
      taskId: a.task_id,
      seconds: a.seconds,
      endedAt: a.ended_at,
    })),
  };
}

export function toTimerStopUI(r: TimerStopApiResponse): TimerStopResult {
  return {
    taskId: r.task_id,
    endedAt: r.ended_at,
    seconds: r.seconds,
    totalSpentSeconds: r.total_spent_seconds,
  };
}

export type { TimerStartApiResponse, TimerStopApiResponse };

// ─── Conflict result for 409 responses ───────────────────────────────────────

export class TaskConflict extends Error {
  readonly serverUpdatedAt: string | undefined;

  constructor(serverUpdatedAt?: string) {
    super("Task was modified by another request. Fetch the current version and retry.");
    this.name = "TaskConflict";
    this.serverUpdatedAt = serverUpdatedAt;
  }
}

/** Thrown when completing a task whose timer is still running (409 E_TIMER_RUNNING). */
export class TimerRunningError extends Error {
  constructor() {
    super("Stop the running timer before completing this task.");
    this.name = "TimerRunningError";
  }
}
