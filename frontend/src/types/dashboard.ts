export interface DashboardStatistics {
  total_geral: number;
  por_status: Record<string, number>;
  por_tipo: Record<string, number>;
  por_idioma: Record<string, number>;
  por_semestre: Record<string, number>;
  por_orientador: Record<string, number>;
  por_coorientador: Record<string, number>;
  por_curso: Record<string, number>;
  por_departamento: Record<string, number>;
  por_unidade_academica: Record<string, number>;
}

export type StatisticsDimension =
  | 'por_status'
  | 'por_tipo'
  | 'por_idioma'
  | 'por_semestre'
  | 'por_orientador'
  | 'por_coorientador'
  | 'por_curso'
  | 'por_departamento'
  | 'por_unidade_academica';

export interface DimensionOption {
  label: string;
  key: StatisticsDimension;
}

export interface ChartDatum {
  category: string;
  total: number;
}

export const STATISTICS_DIMENSIONS: DimensionOption[] = [
  { label: 'Status', key: 'por_status' },
  { label: 'Tipo de TCC', key: 'por_tipo' },
  { label: 'Idioma', key: 'por_idioma' },
  { label: 'Semestre', key: 'por_semestre' },
  { label: 'Orientador', key: 'por_orientador' },
  { label: 'Coorientador', key: 'por_coorientador' },
  { label: 'Curso', key: 'por_curso' },
  { label: 'Departamento', key: 'por_departamento' },
  { label: 'Unidade Acadêmica', key: 'por_unidade_academica' },
];
