import { useEffect, useState } from 'react';
import { useLocation, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, BookOpen, GraduationCap, LoaderCircle, Pencil, RefreshCw } from 'lucide-react';
import { getCourse, getStudent } from '../services/studentService';
import type { Course, Student } from '../types/student';

export default function StudentDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const notice = (location.state as { notice?: string } | null)?.notice;
  const studentId = Number(id);
  const validId = Number.isInteger(studentId) && studentId > 0;
  const [student, setStudent] = useState<Student | null>(null);
  const [course, setCourse] = useState<Course | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [courseError, setCourseError] = useState('');
  const [notFound, setNotFound] = useState(false);
  const [retry, setRetry] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    async function load() {
      setLoading(true); setError(''); setCourseError(''); setNotFound(false);
      if (!validId) {
        setNotFound(true); setError('O identificador informado não é válido.'); setLoading(false); return;
      }
      try {
        const item = await getStudent(studentId, controller.signal);
        if (controller.signal.aborted) return;
        setStudent(item);
        try {
          const relatedCourse = await getCourse(item.curso, controller.signal);
          if (!controller.signal.aborted) setCourse(relatedCourse);
        } catch (err) {
          if (!controller.signal.aborted) setCourseError(err instanceof Error ? err.message : 'Não foi possível recuperar o curso.');
        }
      } catch (err) {
        if (controller.signal.aborted) return;
        const status = (err as Error & { status?: number }).status;
        setNotFound(status === 404);
        setError(err instanceof Error ? err.message : 'Não foi possível carregar o aluno.');
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    }
    void load();
    return () => controller.abort();
  }, [studentId, validId, retry]);

  if (loading) return <main className="page-content"><div className="form-state"><LoaderCircle className="spin" size={24}/> Carregando aluno e curso...</div></main>;
  if (error || !student) return <main className="page-content"><div className="detail-state state-message error-state"><strong>{notFound ? 'Aluno não encontrado' : 'Não foi possível carregar este aluno.'}</strong><p>{error || 'O registro solicitado não está disponível.'}</p><div className="detail-state-actions">{!notFound && <button className="button-secondary" onClick={() => setRetry((v) => v + 1)}><RefreshCw size={14}/> Tentar novamente</button>}<button className="button-primary" onClick={() => navigate('/alunos')}><ArrowLeft size={15}/> Voltar à listagem</button></div></div></main>;

  return <main className="page-content student-detail-page">
    <div className="form-page-heading student-page-heading">
      <div><span className="eyebrow">ACERVO ACADÊMICO · IDENTIFICAÇÃO</span><h1>Visualização do aluno</h1><p>Consulte os dados cadastrais e o curso relacionado.</p></div>
      <div className="detail-header-actions">
        <button type="button" className="button-secondary" onClick={() => navigate('/alunos')}><ArrowLeft size={15}/> Voltar à listagem</button>
      </div>
    </div>
    {notice && <div className="form-alert success-state student-success-notice" role="status">{notice}</div>}
    <section className="student-profile-card">
      <div className="student-profile-top"><GraduationCap size={21}/><span>IDENTIFICAÇÃO ESTUDANTIL</span><span className="document-form-line"/></div>
      <div className="student-profile-body">
        <div className="student-profile-main">
          <span className="student-card-eyebrow">NOME DO ALUNO</span>
          <h2>{student.nome}</h2>
          <div className="student-profile-enrollment"><span>MATRÍCULA</span><strong>{student.matricula}</strong></div>
        </div>
        <button type="button" className="button-primary detail-edit-button" onClick={() => navigate(`/alunos/${student.id}/editar`)}><Pencil size={15}/> Editar</button>
      </div>
    </section>
    <section className="student-profile-card course-profile-card">
      <div className="student-profile-top"><BookOpen size={21}/><span>IDENTIFICAÇÃO DO CURSO</span><span className="document-form-line"/></div>
      {course ? <div className="course-profile-body">
        <h2>{course.nome}</h2>
        <div className="course-profile-meta"><span><small>SIGLA</small><strong>{course.sigla}</strong></span><span><small>CÓDIGO</small><strong>{course.codigo}</strong></span></div>
      </div> : <div className="student-course-unavailable"><strong>Dados do curso indisponíveis</strong><p>{courseError || 'Não foi possível recuperar o curso associado a este aluno.'}</p><button className="button-secondary" onClick={() => setRetry((v) => v + 1)}><RefreshCw size={14}/> Tentar novamente</button></div>}
    </section>
  </main>;
}
