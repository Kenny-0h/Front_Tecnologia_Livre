import type { Aluno, Professor, Paginated } from '../types/entities';
import type { TCCDetail, TCCPayload } from '../types/tccForm';

const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL ?? '').replace(/\/$/, '');
const API = `${API_BASE_URL}/api`;

async function request<T>(url: string, init?: RequestInit): Promise<T> {
  const headers = new Headers(init?.headers);
  headers.set('Accept', 'application/json');
  const response = await fetch(url, { ...init, headers });
  if (!response.ok) {
    let message = `A operação não foi concluída (HTTP ${response.status}).`;
    let data: Record<string, unknown> | undefined;
    try { data = await response.json(); if (data?.detail) message = String(data.detail); } catch { /* resposta sem JSON */ }
    throw Object.assign(new Error(message), { status: response.status, data });
  }
  if (response.status === 204) return undefined as T;
  return response.json() as Promise<T>;
}

export function getTCC(id: number, signal?: AbortSignal) {
  return request<TCCDetail>(`${API}/tccs/${id}/`, { signal });
}
export function getAluno(id: number, signal?: AbortSignal) {
  return request<Aluno>(`${API}/alunos/${id}/`, { signal });
}
export function getProfessor(id: number, signal?: AbortSignal) {
  return request<Professor>(`${API}/professores/${id}/`, { signal });
}
export function searchParticipants(kind: 'aluno' | 'professor', term: string, url?: string, signal?: AbortSignal) {
  const endpoint = kind === 'aluno' ? 'alunos' : 'professores';
  const target = url ?? `${API}/${endpoint}/?search=${encodeURIComponent(term)}`;
  return request<Paginated<Aluno | Professor> | (Aluno | Professor)[]>(target, { signal });
}
export async function saveTCC(payload: TCCPayload, file: File | null, id?: number) {
  const body = new FormData();
  Object.entries(payload).forEach(([key, value]) => {
    body.append(key, value === null || value === undefined ? '' : String(value));
  });
  if (file) body.append('arquivo', file);
  const url = `${API}/tccs/${id ? `${id}/` : ''}`;
  return request<TCCDetail>(url, { method: id ? 'PATCH' : 'POST', body });
}
