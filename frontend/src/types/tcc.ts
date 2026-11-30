export interface TCC {
  id: number;
  titulo: string;
  resumo: string;
  palavras_chave: string;
  tipo_display: string;
  idioma_display: string;
  status_display: string;
}

export type TCCListResponse = TCC[] | {
  results: TCC[];
  count?: number;
  next?: string | null;
  previous?: string | null;
};
