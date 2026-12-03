import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Building2, LoaderCircle, Plus, RefreshCw, Search } from 'lucide-react';
import { getAcademicUnits } from '../services/academicUnitService';
import { getDepartments } from '../services/departmentService';
import type { AcademicUnit } from '../types/academicUnit';
import type { Department } from '../types/department';

export default function DepartmentList() {
  const navigate = useNavigate();
  const [search, setSearch] = useState('');
  const [departments, setDepartments] = useState<Department[]>([]);
  const [units, setUnits] = useState<AcademicUnit[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [retry, setRetry] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    setLoading(true); setError('');
    Promise.all([getDepartments(controller.signal), getAcademicUnits(controller.signal, retry > 0)])
      .then(([deps, unitList]) => {
        if (controller.signal.aborted) return;
        setDepartments(deps);
        setUnits(unitList);
      })
      .catch((err: unknown) => {
        if (err instanceof Error && err.name !== 'AbortError') setError(err.message);
      })
      .finally(() => { if (!controller.signal.aborted) setLoading(false); });
    return () => controller.abort();
  }, [retry]);

  const unitById = useMemo(() => new Map(units.map((u) => [u.id, u])), [units]);
  const term = search.trim().toLowerCase();
  const filtered = useMemo(
    () => (term ? departments.filter((d) => d.nome.toLowerCase().includes(term)) : departments),
    [departments, term],
  );

  return (
    <main className="page-content professor-list-page">
      <div className="page-heading professor-list-heading">
        <div>
          <span className="eyebrow">ACERVO ACADÊMICO</span>
          <h1>Departamentos</h1>
          <p>Localize e consulte os departamentos registrados no sistema.</p>
        </div>
        <div className="professor-list-actions">
          <button type="button" className="button-primary" onClick={() => navigate('/departamentos/novo')}>
            <Plus size={16} /> Novo departamento
          </button>
          {!loading && !error && (
            <span className="tcc-result-count">
              {filtered.length} {filtered.length === 1 ? 'departamento encontrado' : 'departamentos encontrados'}
            </span>
          )}
        </div>
      </div>

      <section className="tcc-search-section" aria-label="Busca de departamentos">
        <label className="tcc-search-box">
          <Search size={20} aria-hidden="true" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Buscar departamento pelo nome..."
            aria-label="Buscar departamentos pelo nome"
          />
          {search && (
            <button type="button" className="clear-search" onClick={() => setSearch('')} aria-label="Limpar busca">×</button>
          )}
        </label>
      </section>

      <section className="professor-results" aria-label="Lista de departamentos" aria-busy={loading}>
        {loading && <div className="form-state"><LoaderCircle className="spin" size={23} /> Carregando departamentos e unidades acadêmicas...</div>}
        {!loading && error && (
          <div className="state-message error-state">
            <strong>Não foi possível carregar os departamentos.</strong>
            <p>{error}</p>
            <button type="button" className="button-primary retry-button" onClick={() => setRetry((v) => v + 1)}>
              <RefreshCw size={14} /> Tentar novamente
            </button>
          </div>
        )}
        {!loading && !error && departments.length === 0 && (
          <div className="tcc-empty-state">
            <span className="tcc-empty-icon"><Building2 size={25} /></span>
            <strong>Ainda não há departamentos cadastrados</strong>
            <p>Não existem departamentos disponíveis no momento.</p>
          </div>
        )}
        {!loading && !error && departments.length > 0 && filtered.length === 0 && (
          <div className="tcc-empty-state">
            <span className="tcc-empty-icon"><Building2 size={25} /></span>
            <strong>Nenhum departamento encontrado</strong>
            <p>Nenhum departamento corresponde ao nome pesquisado.</p>
          </div>
        )}
        {!loading && !error && filtered.length > 0 && (
          <div className="professor-card-list">
            {filtered.map((department) => {
              const unit = unitById.get(department.unidade_academica);
              return (
                <button type="button" className="professor-id-card" key={department.id} onClick={() => navigate(`/departamentos/${department.id}`)}>
                  <span className="professor-card-mark"><Building2 size={19} /></span>
                  <span className="professor-card-content">
                    <span className="professor-card-eyebrow">IDENTIFICAÇÃO DO DEPARTAMENTO</span>
                    <strong className="professor-card-name">{department.nome}</strong>
                    <span className="professor-card-meta">
                      <span><small>SIGLA</small>{department.sigla}</span>
                      <span><small>UNIDADE ACADÊMICA</small>{unit ? unit.nome : 'Unidade acadêmica indisponível'}</span>
                    </span>
                  </span>
                  <span className="student-card-arrow" aria-hidden="true">↗</span>
                </button>
              );
            })}
          </div>
        )}
      </section>
    </main>
  );
}