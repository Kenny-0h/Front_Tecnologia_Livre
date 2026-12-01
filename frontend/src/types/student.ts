export interface Course {
  id: number;
  nome: string;
  sigla: string;
  codigo: string;
}
export interface Student {
  id: number;
  nome: string;
  matricula: string;
  curso: number;
}
export interface ApiList<T> {
  results: T[];
  next: string | null;
  count?: number;
}
