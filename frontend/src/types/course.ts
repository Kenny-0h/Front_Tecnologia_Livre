export interface Course {
  id: number;
  nome: string;
  sigla: string;
  codigo: string;
}

export type CoursePayload = Pick<Course, 'nome' | 'sigla' | 'codigo'>;