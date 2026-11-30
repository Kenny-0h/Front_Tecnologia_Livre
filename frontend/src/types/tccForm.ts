export interface TCCDetail {
  id: number; titulo: string; resumo: string; palavras_chave: string;
  tipo: string; idioma: string; status: string;
  aluno: number; orientador: number; coorientador: number | null;
  presidente: number; primeiro_membro: number; segundo_membro: number;
  semestre_letivo_defesa: string | null; arquivo: string | null;
  status_display?: string; tipo_display?: string; idioma_display?: string;
}
export interface TCCPayload {
  titulo: string; resumo: string; palavras_chave: string; tipo: string; idioma: string; status: string;
  aluno: number; orientador: number; coorientador: number | null;
  presidente: number; primeiro_membro: number; segundo_membro: number;
  semestre_letivo_defesa: string | null;
}
