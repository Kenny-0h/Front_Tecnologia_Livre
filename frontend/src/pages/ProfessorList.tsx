import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { LoaderCircle, Plus, RefreshCw, Search, Users } from 'lucide-react';
import { getDepartments, getProfessors } from '../services/professorService';
import type { Department, Professor } from '../types/professor';

export default function ProfessorList() {
  const navigate = useNavigate();
  const [input, setInput] = useState('');
  const [search, setSearch] = useState('');
  const [professors, setProfessors] = useState<Professor[]>([]);
  const [departments, setDepartments] = useState<Department[]>([]);
  const [departmentError, setDepartmentError] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [retry, setRetry] = useState(0);

  useEffect(() => {
    const timer = window.setTimeout(() => setSearch(input.trim()), 350);
    return () => window.clearTimeout(timer);
  }, [input]);

  useEffect(() => {
    const controller = new AbortController();
    getDepartments(controller.signal).then(setDepartments).catch((err: unknown) => {
      if (err instanceof Error && err.name !== 'AbortError') setDepartmentError(err.message);
    });
    return () => controller.abort();
  }, [retry]);

  useEffect(() => {
    const controller = new AbortController();
    setLoading(true); setError('');
    getProfessors(search, controller.signal).then(setProfessors).catch((err: unknown) => {
      if (err instanceof Error && err.name !== 'AbortError') setError(err.message);
    }).finally(() => { if (!controller.signal.aborted) setLoading(false); });
    return () => controller.abort();
  }, [search, retry]);

  const departmentById = useMemo(() => new Map(departments.map((item) => [item.id, item])), [departments]);

  return <main className="page-content professor-list-page">
    <div className="page-heading professor-list-heading"><div><span className="eyebrow">ACERVO ACADÊMICO</span><h1>Professores</h1><p>Localize e consulte os professores registrados no sistema.</p></div>
      <div className="professor-list-actions"><button type="button" className="button-primary" onClick={() => navigate('/professores/novo')}><Plus size={16}/> Novo professor</button>{!loading && !error && <span className="tcc-result-count">{professors.length} {professors.length === 1 ? 'professor encontrado' : 'professores encontrados'}</span>}</div>
    </div>
    <section className="tcc-search-section" aria-label="Busca de professores"><label className="tcc-search-box"><Search size={20} aria-hidden="true"/><input type="search" value={input} onChange={(event) => setInput(event.target.value)} placeholder="Buscar professor pelo nome..." aria-label="Buscar professores pelo nome"/>{input && <button type="button" className="clear-search" onClick={() => setInput('')} aria-label="Limpar busca">×</button>}</label></section>
    <section className="professor-results" aria-label="Lista de professores" aria-busy={loading}>
      {loading && <div className="form-state"><LoaderCircle className="spin" size={23}/> Carregando professores...</div>}
      {!loading && error && <div className="state-message error-state"><strong>Não foi possível carregar os professores.</strong><p>{error}</p><button className="button-primary retry-button" onClick={() => setRetry((v) => v + 1)}><RefreshCw size={14}/> Tentar novamente</button></div>}
      {!loading && !error && professors.length === 0 && <div className="tcc-empty-state"><span className="tcc-empty-icon"><Users size={25}/></span><strong>{search ? 'Nenhum professor encontrado' : 'Ainda não há professores cadastrados'}</strong><p>{search ? 'Tente buscar por outro nome.' : 'Os professores cadastrados serão apresentados aqui.'}</p></div>}
      {!loading && !error && professors.length > 0 && <div className="professor-card-list">{professors.map((professor) => {
        const department = departmentById.get(professor.departamento);
        return <button type="button" className="professor-id-card" key={professor.id} onClick={() => navigate(`/professores/${professor.id}`)}>
          <span className="professor-card-mark"><Users size={19}/></span><span className="professor-card-content"><span className="professor-card-eyebrow">IDENTIFICAÇÃO DOCENTE</span><strong className="professor-card-name">{professor.nome}</strong><span className="professor-card-meta"><span><small>DEPARTAMENTO</small>{department ? department.nome : 'Dados do departamento indisponíveis'}</span>{department?.sigla && <span><small>SIGLA</small>{department.sigla}</span>}</span></span><span className="student-card-arrow" aria-hidden="true">↗</span>
        </button>;
      })}</div>}
      {!loading && !error && departmentError && professors.length > 0 && <p className="professor-department-warning">Não foi possível carregar os dados dos departamentos: {departmentError}</p>}
    </section>
  </main>;
}
