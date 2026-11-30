export interface Aluno { id: number; nome: string; matricula: string; curso?: number; }
export interface Professor { id: number; nome: string; departamento?: number; }
export type ParticipantKind = 'aluno' | 'professor';
export interface Paginated<T> { results: T[]; next: string | null; count?: number; }
