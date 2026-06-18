import { API_PROXY_PREFIX } from "@/lib/api/config";
import { getClientAccessToken } from "@/lib/auth/userProfile";
import { getNewAccessToken } from "@/services/authServices";
import type {
  Pipeline,
  PipelineApiResponse,
  PipelineKind,
  PipelineStageApiResponse,
  PipelineStatus,
} from "@/lib/pipeline/types";
import { toPipelineUI } from "@/lib/pipeline/types";

function authHeaders(): HeadersInit {
  const token = getClientAccessToken();
  return token ? { Authorization: `Bearer ${token}` } : {};
}

async function doFetch(path: string, options?: RequestInit): Promise<Response> {
  return fetch(`${API_PROXY_PREFIX}${path}`, {
    credentials: "include",
    headers: {
      "Content-Type": "application/json",
      ...authHeaders(),
      ...(options?.headers ?? {}),
    },
    ...options,
  });
}

async function apiFetch<T>(path: string, options?: RequestInit): Promise<T> {
  let res = await doFetch(path, options);
  if (res.status === 401) {
    try {
      const newToken = await getNewAccessToken();
      if (newToken) {
        document.cookie = `accessToken=${encodeURIComponent(newToken)}; path=/; SameSite=Lax`;
        res = await doFetch(path, options);
      }
    } catch {
      // fall through
    }
  }
  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    // Backend AppError shape is { error: { code, message } }; pydantic uses detail.
    throw new Error(
      body?.error?.message ??
        body?.detail?.message ??
        (typeof body?.detail === "string" ? body.detail : undefined) ??
        "Request failed"
    );
  }
  const text = await res.text();
  return text ? (JSON.parse(text) as T) : ({} as T);
}

export async function listPipelines(kind: PipelineKind): Promise<Pipeline[]> {
  const data = await apiFetch<PipelineApiResponse[] | { items: PipelineApiResponse[] }>(
    `/pipelines?kind=${kind}`
  );
  const items = Array.isArray(data) ? data : data.items;
  return items.map(toPipelineUI);
}

export async function createPipeline(kind: PipelineKind, name: string): Promise<Pipeline> {
  const data = await apiFetch<PipelineApiResponse>("/pipelines", {
    method: "POST",
    body: JSON.stringify({ kind, name }),
  });
  return toPipelineUI(data);
}

export async function updatePipeline(
  pipelineId: string,
  payload: { name?: string; is_default?: boolean }
): Promise<Pipeline> {
  const data = await apiFetch<PipelineApiResponse>(`/pipelines/${pipelineId}`, {
    method: "PATCH",
    body: JSON.stringify(payload),
  });
  return toPipelineUI(data);
}

export async function deletePipeline(pipelineId: string): Promise<void> {
  await apiFetch(`/pipelines/${pipelineId}`, { method: "DELETE" });
}

export async function createStage(
  pipelineId: string,
  payload: { name: string; color?: string; position?: number }
): Promise<PipelineStatus> {
  const data = await apiFetch<PipelineStageApiResponse>(`/pipelines/${pipelineId}/stages`, {
    method: "POST",
    body: JSON.stringify(payload),
  });
  return {
    id: data.id,
    name: data.name,
    color: data.color ?? "#3B82F6",
    order: data.position + 1,
    isDefault: data.is_default,
    isTerminal: data.is_terminal,
    win: data.win,
  };
}

export async function updateStage(
  pipelineId: string,
  stageId: string,
  payload: { name?: string; color?: string; position?: number }
): Promise<void> {
  await apiFetch(`/pipelines/${pipelineId}/stages/${stageId}`, {
    method: "PATCH",
    body: JSON.stringify(payload),
  });
}

export async function deleteStage(pipelineId: string, stageId: string): Promise<void> {
  await apiFetch(`/pipelines/${pipelineId}/stages/${stageId}`, { method: "DELETE" });
}

export async function reorderStages(
  pipelineId: string,
  stages: { id: string; position: number }[]
): Promise<void> {
  await apiFetch(`/pipelines/${pipelineId}/stages/reorder`, {
    method: "POST",
    body: JSON.stringify({ stages }),
  });
}
