const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL ?? '').replace(/\/$/, '');
export const API = `${API_BASE_URL}/api`;

export interface ApiList<T> {
  results: T[];
  next: string | null;
  count?: number;
}

export interface ApiRequestError extends Error {
  status?: number;
  fieldErrors?: Record<string, string>;
}

export function unwrap<T>(data: T[] | ApiList<T>): T[] {
  return Array.isArray(data) ? data : data.results;
}

export async function request<T>(
  url: string,
  init?: RequestInit,
  fieldLabels: Record<string, string> = {},
): Promise<T> {
  const headers = new Headers(init?.headers);
  headers.set('Accept', 'application/json');
  if (init?.body && !(init.body instanceof FormData)) {
    headers.set('Content-Type', 'application/json');
  }

  const response = await fetch(url, { ...init, headers });
  if (!response.ok) {
    let message = `A operação não foi concluída (HTTP ${response.status}).`;
    let fieldErrors: Record<string, string> | undefined;
    try {
      const data: unknown = await response.json();
      if (data && typeof data === 'object') {
        const obj = data as Record<string, unknown>;
        const parsed: Record<string, string> = {};
        for (const [key, value] of Object.entries(obj)) {
          if (key === 'detail' || key === 'non_field_errors') continue;
          if (Array.isArray(value) && value.length > 0) parsed[key] = value.map(String).join(' ');
          else if (typeof value === 'string' && value.trim()) parsed[key] = value;
        }
        if (Object.keys(parsed).length > 0) fieldErrors = parsed;

        if (obj.detail) message = String(obj.detail);
        else if (Array.isArray(obj.non_field_errors) && obj.non_field_errors.length > 0) {
          message = obj.non_field_errors.map(String).join(' ');
        } else if (fieldErrors) {
          const [field, text] = Object.entries(fieldErrors)[0];
          message = `${fieldLabels[field] ?? field}: ${text}`;
        }
      }
    } catch { /* resposta sem JSON */ }

    const err: ApiRequestError = Object.assign(new Error(message), {
      status: response.status,
      fieldErrors,
    });
    throw err;
  }

  if (response.status === 204) return undefined as T;
  return response.json() as Promise<T>;
}