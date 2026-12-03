import type { ApiList, Course, Student } from '../types/student';

const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL ?? '').replace(/\/$/, '');
const API = `${API_BASE_URL}/api`;
let coursesCache: Course[] | null = null;
let coursesRequest: Promise<Course[]> | null = null;

async function request<T>(url: string, init?: RequestInit): Promise<T> {
  const headers = new Headers(init?.headers);
  headers.set('Accept', 'application/json');
  if (init?.body && !(init.body instanceof FormData)) headers.set('Content-Type', 'application/json');
  const response = await fetch(url, { ...init, headers });
  if (!response.ok) {
    let message = `A operação não foi concluída (HTTP ${response.status}).`;
    let data: unknown;
    try {
      data = await response.json();
      if (data && typeof data === 'object') {
        const obj = data as Record<string, unknown>;
        if (obj.detail) message = String(obj.detail);
        else {
          const first = Object.entries(obj).find(([, value]) => Array.isArray(value) || typeof value === 'string');
          if (first) message = `${first[0]}: ${Array.isArray(first[1]) ? first[1].join(' ') : first[1]}`;
        }
      }
    } catch { /* resposta sem JSON */ }
    throw Object.assign(new Error(message), { status: response.status, data });
  }
  if (response.status === 204) return undefined as T;
  return response.json() as Promise<T>;
}

function unwrap<T>(data: T[] | ApiList<T>): T[] {
  return Array.isArray(data) ? data : data.results;
}

export async function getStudents(search = '', signal?: AbortSignal): Promise<Student[]> {
  const params = new URLSearchParams();
  if (search.trim()) params.set('search', search.trim());
  const query = params.toString();
  const data = await request<Student[] | ApiList<Student>>(`${API}/alunos/${query ? `?${query}` : ''}`, { signal });
  return unwrap(data);
}

export function getStudent(id: number, signal?: AbortSignal) {
  return request<Student>(`${API}/alunos/${id}/`, { signal });
}

export function getCourses(_signal?: AbortSignal, force = false): Promise<Course[]> {
  if (coursesCache && !force) {
    return Promise.resolve(coursesCache);
  }
  if (coursesRequest && !force) {
    return coursesRequest;
  }
  coursesRequest = request<Course[] | ApiList<Course>>(`${API}/cursos/`)
      .then((data) => {
        coursesCache = unwrap(data);
        return coursesCache;
      })
      .finally(() => {
        coursesRequest = null;
      });

  return coursesRequest;
}

export function getCourse(id: number, signal?: AbortSignal) {
  return request<Course>(`${API}/cursos/${id}/`, { signal });
}

export async function createStudent(payload: Pick<Student, 'nome' | 'matricula' | 'curso'>) {
  const result = await request<Student>(`${API}/alunos/`, {
    method: 'POST',
    body: JSON.stringify(payload),
  });
  return result;
}

export function updateStudent(id: number, payload: Pick<Student, 'nome' | 'matricula' | 'curso'>) {
  return request<Student>(`${API}/alunos/${id}/`, {
    method: 'PATCH',
    body: JSON.stringify(payload),
  });
}
export function clearCoursesCache() {
  coursesCache = null;
}