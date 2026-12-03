import type { Course, CoursePayload } from '../types/course';
import { API, request, unwrap } from './apiClient';
import type { ApiList } from './apiClient';
import { clearCoursesCache } from './studentService';

const LABELS = { nome: 'Nome', sigla: 'Sigla', codigo: 'Código' };

export async function getCourses(signal?: AbortSignal): Promise<Course[]> {
  return unwrap(await request<Course[] | ApiList<Course>>(`${API}/cursos/`, { signal }, LABELS));
}

export function getCourse(id: number, signal?: AbortSignal): Promise<Course> {
  return request<Course>(`${API}/cursos/${id}/`, { signal }, LABELS);
}

export async function createCourse(payload: CoursePayload): Promise<Course> {
  const created = await request<Course>(`${API}/cursos/`, { method: 'POST', body: JSON.stringify(payload) }, LABELS);
  clearCoursesCache();
  return created;
}

export async function updateCourse(id: number, payload: CoursePayload): Promise<Course> {
  const updated = await request<Course>(`${API}/cursos/${id}/`, { method: 'PATCH', body: JSON.stringify(payload) }, LABELS);
  clearCoursesCache();
  return updated;
}