export interface Department {
  id: number;
  nome: string;
  sigla: string;
  unidade_academica?: number;
}

export interface Professor {
  id: number;
  nome: string;
  departamento: number;
}

export interface ApiList<T> {
  results: T[];
  next: string | null;
  count?: number;
}
