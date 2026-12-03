export interface Department {
  id: number;
  nome: string;
  sigla: string;
  unidade_academica: number;
}

export type DepartmentCreatePayload = Pick<Department, 'nome' | 'sigla' | 'unidade_academica'>;
export type DepartmentUpdatePayload = Pick<Department, 'nome' | 'sigla'>;