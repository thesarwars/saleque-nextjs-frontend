// ─── API response (snake_case — mirrors AttachmentOut from backend schemas.py) ─

export interface AttachmentApiResponse {
  id: string;
  organization_id: string;
  workspace_id: string;
  uploaded_by: string | null;
  name: string;
  mime_type: string;
  size_bytes: number;
  storage_backend: string;
  source: string;
  is_temporary: boolean;
  attached_at: string | null;
  created_at: string;
  updated_at: string;
  /** Populated by the API layer — proxied download URL. */
  url: string | null;
}

export interface AttachmentListApiResponse {
  items: AttachmentApiResponse[];
  next_cursor: string | null;
  total: number;
}

// ─── UI type (camelCase — consumed by uploader + detail views) ────────────────

export interface Attachment {
  id: string;
  organizationId: string;
  workspaceId: string;
  uploadedBy: string | null;
  name: string;
  mimeType: string;
  sizeBytes: number;
  storageBackend: string;
  source: string;
  isTemporary: boolean;
  attachedAt: string | null;
  createdAt: string;
  updatedAt: string;
  /** Proxied download URL returned by the backend (may be null before storage is resolved). */
  url: string | null;
}

/** Map a raw API response to the camelCase UI shape. */
export function toAttachmentUI(r: AttachmentApiResponse): Attachment {
  return {
    id: r.id,
    organizationId: r.organization_id,
    workspaceId: r.workspace_id,
    uploadedBy: r.uploaded_by,
    name: r.name,
    mimeType: r.mime_type,
    sizeBytes: r.size_bytes,
    storageBackend: r.storage_backend,
    source: r.source,
    isTemporary: r.is_temporary,
    attachedAt: r.attached_at,
    createdAt: r.created_at,
    updatedAt: r.updated_at,
    url: r.url,
  };
}

// ─── Storage usage (mirrors StorageUsageOut from backend schemas.py) ──────────

export interface StorageUsageApiResponse {
  used_bytes: number;
  limit_bytes: number;
}

/** Per-workspace storage usage against the quota (camelCase UI shape). */
export interface StorageUsage {
  usedBytes: number;
  limitBytes: number;
}

export function toStorageUsageUI(r: StorageUsageApiResponse): StorageUsage {
  return { usedBytes: r.used_bytes, limitBytes: r.limit_bytes };
}

// ─── Query params for listAttachments ────────────────────────────────────────

export interface ListAttachmentsParams {
  parent_kind?: string;
  parent_id?: string;
  usage?: string;
  mime_type?: string;
  uploaded_by?: string;
  is_temporary?: boolean;
  cursor?: string;
  /** 0-based row offset for numbered-page pagination (mutually exclusive with cursor). */
  offset?: number;
  limit?: number;
}
