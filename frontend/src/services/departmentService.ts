import type { Department, DepartmentCreatePayload, DepartmentUpdatePayload } from '../types/department';
import { API, request, unwrap } from './apiClient';
import type { ApiList } from './apiClient';
import { clearDepartmentsCache } from './professorService';

const LABELS = { nome: 'Nome', sigla: 'Sigla', unidade_academica: 'Unidade Acadêmica' };

export async function getDepartments(signal?: AbortSignal): Promise<Department[]> {
  return unwrap(await request<Department[] | ApiList<Department>>(`${API}/departamentos/`, { signal }, LABELS));
}

export function getDepartment(id: number, signal?: AbortSignal): Promise<Department> {
  return request<Department>(`${API}/departamentos/${id}/`, { signal }, LABELS);
}

export async function createDepartment(payload: DepartmentCreatePayload): Promise<Department> {
  const created = await request<Department>(`${API}/departamentos/`, { method: 'POST', body: JSON.stringify(payload) }, LABELS);
  clearDepartmentsCache();
  return created;
}

export async function updateDepartment(id: number, payload: DepartmentUpdatePayload): Promise<Department> {
  const updated = await request<Department>(`${API}/departamentos/${id}/`, { method: 'PATCH', body: JSON.stringify(payload) }, LABELS);
  clearDepartmentsCache();
  return updated;
}