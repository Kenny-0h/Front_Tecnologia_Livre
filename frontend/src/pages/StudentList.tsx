import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { GraduationCap, LoaderCircle, Plus, RefreshCw, Search } from 'lucide-react';
import { getCourses, getStudents } from '../services/studentService';
import type { Course, Student } from '../types/student';

export default function StudentList() {
  const navigate = useNavigate();
  const [input, setInput] = useState('');
  const [search, setSearch] = useState('');
  const [students, setStudents] = useState<Student[]>([]);
  const [courses, setCourses] = useState<Course[]>([]);
  const [coursesError, setCoursesError] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [retry, setRetry] = useState(0);

  useEffect(() => {
    const timer = window.setTimeout(() => setSearch(input.trim()), 350);
    return () => window.clearTimeout(timer);
  }, [input]);

  useEffect(() => {
    const controller = new AbortController();
    setCoursesError('');
    getCourses(controller.signal)
      .then(setCourses)
      .catch((err: unknown) => {
        if (err instanceof Error && err.name !== 'AbortError') setCoursesError(err.message);
      });
    return () => controller.abort();
  }, [retry]);

  useEffect(() => {
    const controller = new AbortController();
    setLoading(true);
    setError('');
    getStudents(search, controller.signal)
      .then(setStudents)
      .catch((err: unknown) => {
        if (err instanceof Error && err.name !== 'AbortError') setError(err.message);
      })
      .finally(() => { if (!controller.signal.aborted) setLoading(false); });
    return () => controller.abort();
  }, [search, retry]);

  const courseById = new Map(courses.map((course) => [course.id, course]));

  return (
    <main className="page-content student-list-page">
      <div className="page-heading student-list-heading">
        <div><span className="eyebrow">ACERVO ACADÊMICO</span><h1>Alunos</h1><p>Localize e consulte os alunos registrados no sistema.</p></div>
        <button type="button" className="button-primary create-tcc-button" onClick={() => navigate('/alunos/novo')}><Plus size={16}/> Cadastrar aluno</button>
        {!loading && !error && <span className="tcc-result-count">{students.length} {students.length === 1 ? 'aluno encontrado' : 'alunos encontrados'}</span>}
      </div>

      <section className="tcc-search-section" aria-label="Busca de alunos">
        <label className="tcc-search-box">
          <Search size={20} aria-hidden="true"/>
          <input type="search" value={input} onChange={(event) => setInput(event.target.value)} placeholder="Buscar por nome ou matrícula..." aria-label="Buscar alunos por nome ou matrícula"/>
          {input && <button type="button" className="clear-search" onClick={() => setInput('')} aria-label="Limpar busca">×</button>}
        </label>
      </section>

      <section className="student-results" aria-label="Lista de alunos" aria-busy={loading}>
        {loading && <div className="form-state"><LoaderCircle className="spin" size={23}/> Carregando alunos...</div>}
        {!loading && error && <div className="state-message error-state"><strong>Não foi possível carregar os alunos.</strong><p>{error}</p><button className="button-primary retry-button" onClick={() => setRetry((v) => v + 1)}><RefreshCw size={14}/> Tentar novamente</button></div>}
        {!loading && !error && students.length === 0 && <div className="tcc-empty-state"><span className="tcc-empty-icon"><GraduationCap size={25}/></span><strong>{search ? 'Nenhum aluno encontrado' : 'Ainda não há alunos cadastrados'}</strong><p>{search ? 'Tente buscar por outro nome ou matrícula.' : 'Os alunos cadastrados serão apresentados aqui.'}</p></div>}
        {!loading && !error && students.length > 0 && <div className="student-card-list">
          {students.map((student) => {
            const course = courseById.get(student.curso);
            return <button type="button" className="student-id-card" key={student.id} onClick={() => navigate(`/alunos/${student.id}`)}>
              <span className="student-card-mark"><GraduationCap size={19}/></span>
              <span className="student-card-content">
                <span className="student-card-eyebrow">IDENTIFICAÇÃO ESTUDANTIL</span>
                <strong className="student-card-name">{student.nome}</strong>
                <span className="student-card-meta">
                  <span><small>MATRÍCULA</small>{student.matricula}</span>
                  <span><small>CURSO</small>{coursesError ? 'Indisponível' : course?.nome ?? (courses.length ? 'Curso não disponível' : 'Carregando curso...')}</span>
                </span>
              </span>
              <span className="student-card-arrow" aria-hidden="true">↗</span>
            </button>;
          })}
        </div>}
        {!loading && !error && coursesError && students.length > 0 && <p className="student-course-warning">Não foi possível carregar os dados dos cursos: {coursesError}</p>}
      </section>
    </main>
  );
}
