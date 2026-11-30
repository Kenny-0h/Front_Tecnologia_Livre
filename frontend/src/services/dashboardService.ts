import type { DashboardStatistics } from '../types/dashboard';

const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL ?? '').replace(/\/$/, '');

export async function getDashboardStatistics(): Promise<DashboardStatistics> {
  const response = await fetch(`${API_BASE_URL}/api/tccs/estatisticas/`, {
    method: 'GET',
    headers: { Accept: 'application/json' },
  });

  if (!response.ok) {
    throw new Error(`Não foi possível carregar as estatísticas (HTTP ${response.status}).`);
  }

  return (await response.json()) as DashboardStatistics;
}
