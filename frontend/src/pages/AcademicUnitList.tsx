import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Landmark, LoaderCircle, Plus, RefreshCw, Search } from 'lucide-react';
import { getAcademicUnits } from '../services/academicUnitService';
import type { AcademicUnit } from '../types/academicUnit';

export default function AcademicUnitList() {
  const navigate = useNavigate();
  const [search, setSearch] = useState('');
  const [units, setUnits] = useState<AcademicUnit[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [retry, setRetry] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    setLoading(true); setError('');
    getAcademicUnits(controller.signal, retry > 0)
      .then(setUnits)
      .catch((err: unknown) => {
        if (err instanceof Error && err.name !== 'AbortError') setError(err.message);
      })
      .finally(() => { if (!controller.signal.aborted) setLoading(false); });
    return () => controller.abort();
  }, [retry]);

  const term = search.trim().toLowerCase();
  const filtered = useMemo(
    () => (term ? units.filter((u) => u.nome.toLowerCase().includes(term)) : units),
    [units, term],
  );

  return (
    <main className="page-content professor-list-page">
      <div className="page-heading professor-list-heading">
        <div>
          <span className="eyebrow">ACERVO ACADÊMICO</span>
          <h1>Unidades Acadêmicas</h1>
          <p>Localize e consulte as unidades acadêmicas registradas no sistema.</p>
        </div>
        <div className="professor-list-actions">
          <button type="button" className="button-primary" onClick={() => navigate('/unidades-academicas/novo')}>
            <Plus size={16} /> Nova unidade
          </button>
          {!loading && !error && (
            <span className="tcc-result-count">
              {filtered.length} {filtered.length === 1 ? 'unidade encontrada' : 'unidades encontradas'}
            </span>
          )}
        </div>
      </div>

      <section className="tcc-search-section" aria-label="Busca de unidades acadêmicas">
        <label className="tcc-search-box">
          <Search size={20} aria-hidden="true" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Buscar unidade acadêmica pelo nome..."
            aria-label="Buscar unidades acadêmicas pelo nome"
          />
          {search && (
            <button type="button" className="clear-search" onClick={() => setSearch('')} aria-label="Limpar busca">×</button>
          )}
        </label>
      </section>

      <section className="professor-results" aria-label="Lista de unidades acadêmicas" aria-busy={loading}>
        {loading && <div className="form-state"><LoaderCircle className="spin" size={23} /> Carregando unidades acadêmicas...</div>}
        {!loading && error && (
          <div className="state-message error-state">
            <strong>Não foi possível carregar as unidades acadêmicas.</strong>
            <p>{error}</p>
            <button type="button" className="button-primary retry-button" onClick={() => setRetry((v) => v + 1)}>
              <RefreshCw size={14} /> Tentar novamente
            </button>
          </div>
        )}
        {!loading && !error && units.length === 0 && (
          <div className="tcc-empty-state">
            <span className="tcc-empty-icon"><Landmark size={25} /></span>
            <strong>Ainda não há unidades acadêmicas cadastradas</strong>
            <p>Não existem unidades acadêmicas disponíveis no momento.</p>
          </div>
        )}
        {!loading && !error && units.length > 0 && filtered.length === 0 && (
          <div className="tcc-empty-state">
            <span className="tcc-empty-icon"><Landmark size={25} /></span>
            <strong>Nenhuma unidade acadêmica encontrada</strong>
            <p>Nenhuma unidade corresponde ao nome pesquisado.</p>
          </div>
        )}
        {!loading && !error && filtered.length > 0 && (
          <div className="professor-card-list">
            {filtered.map((unit) => (
              <button type="button" className="professor-id-card" key={unit.id} onClick={() => navigate(`/unidades-academicas/${unit.id}`)}>
                <span className="professor-card-mark"><Landmark size={19} /></span>
                <span className="professor-card-content">
                  <span className="professor-card-eyebrow">IDENTIFICAÇÃO DA UNIDADE ACADÊMICA</span>
                  <strong className="professor-card-name">{unit.nome}</strong>
                  <span className="professor-card-meta">
                    <span><small>SIGLA</small>{unit.sigla}</span>
                  </span>
                </span>
                <span className="student-card-arrow" aria-hidden="true">↗</span>
              </button>
            ))}
          </div>
        )}
      </section>
    </main>
  );
}