import type { ApiList, Department, Professor } from '../types/professor';

const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL ?? '').replace(/\/$/, '');
const API = `${API_BASE_URL}/api`;
let departmentsCache: Department[] | null = null;
let departmentsRequest: Promise<Department[]> | null = null;

async function request<T>(url: string, init?: RequestInit): Promise<T> {
  const headers = new Headers(init?.headers);
  headers.set('Accept', 'application/json');
  if (init?.body && !(init.body instanceof FormData)) headers.set('Content-Type', 'application/json');
  const response = await fetch(url, { ...init, headers });
  if (!response.ok) {
    let message = `A operação não foi concluída (HTTP ${response.status}).`;
    try {
      const data: unknown = await response.json();
      if (data && typeof data === 'object') {
        const obj = data as Record<string, unknown>;
        if (obj.detail) message = String(obj.detail);
        else {
          const first = Object.entries(obj).find(([, value]) => Array.isArray(value) || typeof value === 'string');
          if (first) message = `${first[0]}: ${Array.isArray(first[1]) ? first[1].join(' ') : first[1]}`;
        }
      }
    } catch { /* resposta sem JSON */ }
    throw Object.assign(new Error(message), { status: response.status });
  }
  if (response.status === 204) return undefined as T;
  return response.json() as Promise<T>;
}

function unwrap<T>(data: T[] | ApiList<T>): T[] {
  return Array.isArray(data) ? data : data.results;
}

export async function getProfessors(search = '', signal?: AbortSignal): Promise<Professor[]> {
  const params = new URLSearchParams();
  if (search.trim()) params.set('search', search.trim());
  const query = params.toString();
  const data = await request<Professor[] | ApiList<Professor>>(`${API}/professores/${query ? `?${query}` : ''}`, { signal });
  return unwrap(data);
}

export function getProfessor(id: number, signal?: AbortSignal) {
  return request<Professor>(`${API}/professores/${id}/`, { signal });
}

export function getDepartments(signal?: AbortSignal, force = false): Promise<Department[]> {
  if (departmentsCache && !force) return Promise.resolve(departmentsCache);
  if (departmentsRequest && !force) return departmentsRequest;
  departmentsRequest = request<Department[] | ApiList<Department>>(`${API}/departamentos/`, { signal })
    .then((data) => { departmentsCache = unwrap(data); return departmentsCache; })
    .finally(() => { departmentsRequest = null; });
  return departmentsRequest;
}

export function createProfessor(payload: Pick<Professor, 'nome' | 'departamento'>) {
  return request<Professor>(`${API}/professores/`, { method: 'POST', body: JSON.stringify(payload) });
}

export function updateProfessor(id: number, payload: Pick<Professor, 'nome' | 'departamento'>) {
  return request<Professor>(`${API}/professores/${id}/`, { method: 'PATCH', body: JSON.stringify(payload) });
}
export function clearDepartmentsCache() {
  departmentsCache = null;
}