import { useMemo } from 'react';
import {
  Bar, BarChart, CartesianGrid, Legend, ResponsiveContainer, Tooltip, XAxis, YAxis,
} from 'recharts';
import type { DashboardStatistics, StatisticsDimension } from '../../types/dashboard';
import { STATISTICS_DIMENSIONS } from '../../types/dashboard';

interface Props {
  statistics: DashboardStatistics;
  dimension: StatisticsDimension;
  onDimensionChange: (dimension: StatisticsDimension) => void;
}

function CategoryTick(props: { x?: number; y?: number; payload?: { value: string } }) {
  const { x = 0, y = 0, payload } = props;
  const label = String(payload?.value ?? '');
  const words = label.split(/\s+/);
  const lines: string[] = [];
  let currentLine = '';
  for (const word of words) {
    const candidate = currentLine ? `${currentLine} ${word}` : word;
    if (candidate.length > 27 && currentLine) {
      lines.push(currentLine);
      currentLine = word;
    } else {
      currentLine = candidate;
    }
  }
  if (currentLine) lines.push(currentLine);
  return (
    <text x={x} y={y} textAnchor="end" fill="var(--text-secondary)" fontSize={12}>
      {lines.map((line, index) => <tspan key={`${line}-${index}`} x={x} dy={index === 0 ? 0 : 14}>{line}</tspan>)}
    </text>
  );
}

export default function StatisticsChart({ statistics, dimension, onDimensionChange }: Props) {
  const selected = STATISTICS_DIMENSIONS.find((item) => item.key === dimension)!;
  const data = useMemo(() => {
    const entries = Object.entries(statistics[dimension] ?? {});
    return entries.map(([category, total]) => ({ category: category || 'Não informado', total }));
  }, [statistics, dimension]);
  const chartHeight = Math.max(300, data.length * 58 + 60);

  return (
    <section className="panel chart-panel">
      <div className="section-heading chart-heading">
        <div><span className="eyebrow">DISTRIBUIÇÃO ESTATÍSTICA</span><h2>TCCs por {selected.label.toLocaleLowerCase('pt-BR')}</h2><p>Visualize a quantidade de trabalhos em cada categoria.</p></div>
        <label className="dimension-select-wrap">
          <span>Dimensão</span>
          <select value={dimension} onChange={(event) => onDimensionChange(event.target.value as StatisticsDimension)} aria-label="Selecionar dimensão estatística">
            {STATISTICS_DIMENSIONS.map((item) => <option value={item.key} key={item.key}>{item.label}</option>)}
          </select>
        </label>
      </div>
      {data.length === 0 ? (
        <div className="chart-empty"><span className="empty-chart-icon">▥</span><strong>Sem dados nesta dimensão</strong><p>Não há registros para apresentar nesta distribuição.</p></div>
      ) : (
        <div className="chart-scroll" style={{ height: chartHeight }}>
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={data} layout="vertical" margin={{ top: 12, right: 24, bottom: 12, left: 8 }} barCategoryGap={14}>
              <CartesianGrid stroke="var(--chart-grid)" horizontal={false} />
              <XAxis type="number" allowDecimals={false} axisLine={false} tickLine={false} tick={{ fill: 'var(--text-muted)', fontSize: 12 }} />
              <YAxis type="category" dataKey="category" width={210} axisLine={false} tickLine={false} tick={<CategoryTick />} interval={0} />
              <Tooltip cursor={{ fill: 'var(--surface-hover)' }} contentStyle={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 10, color: 'var(--text)' }} formatter={(value) => [value, 'Quantidade de TCCs']} />
              <Legend formatter={() => 'Quantidade de TCCs'} />
              <Bar dataKey="total" name="Quantidade de TCCs" fill="var(--chart-bar)" radius={[0, 5, 5, 0]} maxBarSize={24} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}
      {dimension === 'por_departamento' && <p className="chart-note">A distribuição considera o departamento do orientador de cada TCC.</p>}
      {dimension === 'por_unidade_academica' && <p className="chart-note">A distribuição considera a unidade acadêmica do departamento do orientador.</p>}
      {dimension === 'por_coorientador' && <p className="chart-note">TCCs sem coorientador não fazem parte desta distribuição.</p>}
      {dimension === 'por_semestre' && <p className="chart-note">TCCs sem semestre letivo de defesa são omitidos pelo backend.</p>}
    </section>
  );
}
