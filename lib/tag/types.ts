export interface TagApiResponse {
  id: string;
  workspace_id: string;
  name: string;
  color: string | null;
  created_at: string;
  updated_at: string;
}


export interface Tag {
  id: string;
  name: string;
  color: string | null;
}

export function toTagUI(r: TagApiResponse): Tag {
  return { id: r.id, name: r.name, color: r.color };
}

export interface TagListResponse {
  items: TagApiResponse[];
  total: number;
  has_more: boolean;
}

export interface TagCreatePayload {
  name: string;
  color?: string;
}
