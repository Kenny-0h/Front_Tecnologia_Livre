import { useCallback, useEffect, useState } from 'react';
import NavigationCards from '../components/dashboard/NavigationCards';
import StatisticsCards from '../components/dashboard/StatisticsCards';
import StatisticsChart from '../components/dashboard/StatisticsChart';
import { getDashboardStatistics } from '../services/dashboardService';
import type { DashboardStatistics, StatisticsDimension } from '../types/dashboard';

export default function Dashboard() {
  const [statistics, setStatistics] = useState<DashboardStatistics | null>(null);
  const [dimension, setDimension] = useState<StatisticsDimension>('por_departamento');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadStatistics = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const result = await getDashboardStatistics();
      setStatistics(result);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Ocorreu um erro inesperado ao carregar os dados.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { void loadStatistics(); }, [loadStatistics]);

  return (
    <main className="page-content dashboard-page">
      <div className="page-heading">
        <div><span className="eyebrow">VISÃO GERAL</span><h1>Dashboard</h1><p>Acompanhe os trabalhos de conclusão de curso cadastrados no sistema.</p></div>
      </div>

      <section className="content-section"><div className="section-heading"><div><h2>Acesso rápido</h2><p>Navegue diretamente para uma área do sistema.</p></div></div><NavigationCards /></section>

      <section className="content-section"><div className="section-heading"><div><h2>Indicadores gerais</h2><p>Resumo dos trabalhos registrados.</p></div></div>
        {loading ? <div className="metrics-grid" aria-label="Carregando indicadores">{Array.from({ length: 5 }).map((_, index) => <div className="metric-card skeleton-card" key={index}><span className="skeleton skeleton-line" /><span className="skeleton skeleton-number" /><span className="skeleton skeleton-line short" /></div>)}</div>
          : error ? <div className="state-message error-state"><strong>Não foi possível carregar os indicadores.</strong><p>{error}</p><button className="button-primary" onClick={() => void loadStatistics()}>Tentar novamente</button></div>
          : statistics && <><StatisticsCards statistics={statistics} />{statistics.total_geral === 0 && <p className="empty-data-note">Ainda não existem TCCs cadastrados no sistema.</p>}</>}
      </section>

      <section className="content-section"><div className="section-heading"><div><h2>Distribuição dos TCCs</h2><p>Explore as estatísticas por diferentes dimensões.</p></div></div>
        {loading ? <div className="panel chart-skeleton"><span className="skeleton skeleton-line" /><span className="skeleton skeleton-chart" /></div>
          : error ? <div className="state-message muted-state">O gráfico estará disponível quando as estatísticas forem carregadas.</div>
          : statistics && <StatisticsChart statistics={statistics} dimension={dimension} onDimensionChange={setDimension} />}
      </section>
    </main>
  );
}
