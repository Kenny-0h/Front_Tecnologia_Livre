import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Book, LoaderCircle, Plus, RefreshCw, Search } from 'lucide-react';
import { getCourses } from '../services/courseService';
import type { Course } from '../types/course';

export default function CourseList() {
  const navigate = useNavigate();
  const [search, setSearch] = useState('');
  const [courses, setCourses] = useState<Course[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [retry, setRetry] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    setLoading(true); setError('');
    getCourses(controller.signal)
      .then(setCourses)
      .catch((err: unknown) => {
        if (err instanceof Error && err.name !== 'AbortError') setError(err.message);
      })
      .finally(() => { if (!controller.signal.aborted) setLoading(false); });
    return () => controller.abort();
  }, [retry]);

  const term = search.trim().toLowerCase();
  const filtered = useMemo(
    () => (term ? courses.filter((c) => c.nome.toLowerCase().includes(term)) : courses),
    [courses, term],
  );

  return (
    <main className="page-content professor-list-page">
      <div className="page-heading professor-list-heading">
        <div>
          <span className="eyebrow">ACERVO ACADÊMICO</span>
          <h1>Cursos</h1>
          <p>Localize e consulte os cursos registrados no sistema.</p>
        </div>
        <div className="professor-list-actions">
          <button type="button" className="button-primary" onClick={() => navigate('/cursos/novo')}>
            <Plus size={16} /> Novo curso
          </button>
          {!loading && !error && (
            <span className="tcc-result-count">
              {filtered.length} {filtered.length === 1 ? 'curso encontrado' : 'cursos encontrados'}
            </span>
          )}
        </div>
      </div>

      <section className="tcc-search-section" aria-label="Busca de cursos">
        <label className="tcc-search-box">
          <Search size={20} aria-hidden="true" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Buscar curso pelo nome..."
            aria-label="Buscar cursos pelo nome"
          />
          {search && (
            <button type="button" className="clear-search" onClick={() => setSearch('')} aria-label="Limpar busca">×</button>
          )}
        </label>
      </section>

      <section className="professor-results" aria-label="Lista de cursos" aria-busy={loading}>
        {loading && <div className="form-state"><LoaderCircle className="spin" size={23} /> Carregando cursos...</div>}
        {!loading && error && (
          <div className="state-message error-state">
            <strong>Não foi possível carregar os cursos.</strong>
            <p>{error}</p>
            <button type="button" className="button-primary retry-button" onClick={() => setRetry((v) => v + 1)}>
              <RefreshCw size={14} /> Tentar novamente
            </button>
          </div>
        )}
        {!loading && !error && courses.length === 0 && (
          <div className="tcc-empty-state">
            <span className="tcc-empty-icon"><Book size={25} /></span>
            <strong>Ainda não há cursos cadastrados</strong>
            <p>Não existem cursos disponíveis no momento.</p>
          </div>
        )}
        {!loading && !error && courses.length > 0 && filtered.length === 0 && (
          <div className="tcc-empty-state">
            <span className="tcc-empty-icon"><Book size={25} /></span>
            <strong>Nenhum curso encontrado</strong>
            <p>Nenhum curso corresponde ao nome pesquisado.</p>
          </div>
        )}
        {!loading && !error && filtered.length > 0 && (
          <div className="professor-card-list">
            {filtered.map((course) => (
              <button type="button" className="professor-id-card" key={course.id} onClick={() => navigate(`/cursos/${course.id}`)}>
                <span className="professor-card-mark"><Book size={19} /></span>
                <span className="professor-card-content">
                  <span className="professor-card-eyebrow">IDENTIFICAÇÃO DO CURSO</span>
                  <strong className="professor-card-name">{course.nome}</strong>
                  <span className="professor-card-meta">
                    <span><small>SIGLA</small>{course.sigla}</span>
                    <span><small>CÓDIGO</small>{course.codigo}</span>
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