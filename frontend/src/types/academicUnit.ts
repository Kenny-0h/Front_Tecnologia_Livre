export interface AcademicUnit {
  id: number;
  nome: string;
  sigla: string;
}

export type AcademicUnitPayload = Pick<AcademicUnit, 'nome' | 'sigla'>;