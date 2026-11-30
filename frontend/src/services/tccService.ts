import type { TCC, TCCListResponse } from '../types/tcc';

const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL ?? '').replace(/\/$/, '');

export async function getTCCs(search: string, signal?: AbortSignal): Promise<TCC[]> {
  const params = new URLSearchParams();
  if (search.trim()) params.set('search', search.trim());

  const query = params.toString();
  const response = await fetch(`${API_BASE_URL}/api/tccs/${query ? `?${query}` : ''}`, {
    method: 'GET',
    headers: { Accept: 'application/json' },
    signal,
  });

  if (!response.ok) {
    throw new Error(`Não foi possível carregar os TCCs (HTTP ${response.status}).`);
  }

  const data = (await response.json()) as TCCListResponse;
  return Array.isArray(data) ? data : data.results;
}
