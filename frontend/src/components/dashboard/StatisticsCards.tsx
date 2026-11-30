import { CheckCircle2, FileText, Send, XCircle, PencilLine } from 'lucide-react';
import type { DashboardStatistics } from '../../types/dashboard';

interface Props { statistics: DashboardStatistics }

const statusCards = [
  { label: 'Em Elaboração', icon: PencilLine, color: 'violet' },
  { label: 'Enviado', icon: Send, color: 'blue' },
  { label: 'Aprovado', icon: CheckCircle2, color: 'green' },
  { label: 'Reprovado', icon: XCircle, color: 'red' },
];

export default function StatisticsCards({ statistics }: Props) {
  return (
    <section className="metrics-grid" aria-label="Indicadores gerais de TCCs">
      <article className="metric-card metric-total">
        <div className="metric-topline"><span>Total de TCCs</span><span className="metric-icon total-icon"><FileText size={19} /></span></div>
        <strong className="metric-value">{statistics.total_geral}</strong>
        <span className="metric-caption">Trabalhos cadastrados no sistema</span>
      </article>
      {statusCards.map(({ label, icon: Icon, color }) => (
        <article className="metric-card" key={label}>
          <div className="metric-topline"><span>{label}</span><span className={`metric-icon ${color}`}><Icon size={18} /></span></div>
          <strong className="metric-value">{statistics.por_status?.[label] ?? 0}</strong>
          <span className="metric-caption">TCCs</span>
        </article>
      ))}
    </section>
  );
}
