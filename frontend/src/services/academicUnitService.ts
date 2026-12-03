import type { AcademicUnit, AcademicUnitPayload } from '../types/academicUnit';
import { API, request, unwrap } from './apiClient';
import type { ApiList } from './apiClient';

const LABELS = { nome: 'Nome', sigla: 'Sigla' };
let unitsCache: AcademicUnit[] | null = null;
let unitsRequest: Promise<AcademicUnit[]> | null = null;

export function clearAcademicUnitsCache() {
  unitsCache = null;
}

export function getAcademicUnits(_signal?: AbortSignal, force = false): Promise<AcademicUnit[]> {
  if (unitsCache && !force) return Promise.resolve(unitsCache);
  if (unitsRequest && !force) return unitsRequest;
  unitsRequest = request<AcademicUnit[] | ApiList<AcademicUnit>>(
    `${API}/unidades-academicas/`,
    undefined,
    LABELS,
  )
    .then((data) => { unitsCache = unwrap(data); return unitsCache; })
    .finally(() => { unitsRequest = null; });
  return unitsRequest;
}

export function getAcademicUnit(id: number, signal?: AbortSignal): Promise<AcademicUnit> {
  return request<AcademicUnit>(`${API}/unidades-academicas/${id}/`, { signal }, LABELS);
}

export async function createAcademicUnit(payload: AcademicUnitPayload): Promise<AcademicUnit> {
  const created = await request<AcademicUnit>(`${API}/unidades-academicas/`, { method: 'POST', body: JSON.stringify(payload) }, LABELS);
  clearAcademicUnitsCache();
  return created;
}

export async function updateAcademicUnit(id: number, payload: AcademicUnitPayload): Promise<AcademicUnit> {
  const updated = await request<AcademicUnit>(`${API}/unidades-academicas/${id}/`, { method: 'PATCH', body: JSON.stringify(payload) }, LABELS);
  clearAcademicUnitsCache();
  return updated;
}