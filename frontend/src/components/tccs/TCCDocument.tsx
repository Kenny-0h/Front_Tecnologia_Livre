import { ArrowUpRight, FileText } from 'lucide-react';
import { Link } from 'react-router-dom';
import type { TCC } from '../../types/tcc';

function statusClass(status: string): string {
  const normalized = status.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  if (normalized.includes('aprovado')) return 'status-approved';
  if (normalized.includes('reprovado')) return 'status-rejected';
  if (normalized.includes('enviado')) return 'status-submitted';
  return 'status-draft';
}

export default function TCCDocument({ tcc, index }: { tcc: TCC; index: number }) {
  return (
    <Link
      to={`/tccs/${tcc.id}`}
      className="tcc-document"
      style={{ zIndex: index + 1 }}
      aria-label={`Abrir TCC: ${tcc.titulo}`}
    >
      <div className="tcc-document-header">
        <div className="tcc-labels" aria-label="Classificação do trabalho">
          <span className="tcc-label label-neutral">{tcc.tipo_display}</span>
          <span className="tcc-label label-neutral">{tcc.idioma_display}</span>
          <span className={`tcc-label ${statusClass(tcc.status_display)}`}>{tcc.status_display}</span>
        </div>
        <div className="tcc-title-wrap">
          <span className="tcc-document-icon"><FileText size={19} /></span>
          <h2>{tcc.titulo}</h2>
        </div>
      </div>
      <div className="tcc-document-divider" />
      <div className="tcc-document-content">
        <p className="tcc-summary">{tcc.resumo}</p>
        <div className="tcc-keywords"><strong>Palavras-chave:</strong> {tcc.palavras_chave}</div>
      </div>
      <span className="tcc-open-hint" aria-hidden="true"><ArrowUpRight size={17} /></span>
    </Link>
  );
}
