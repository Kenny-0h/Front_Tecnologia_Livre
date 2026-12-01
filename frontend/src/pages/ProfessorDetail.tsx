import { useEffect, useState } from 'react';
import { useLocation, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Building2, LoaderCircle, Pencil, RefreshCw, Users } from 'lucide-react';
import { getDepartments, getProfessor } from '../services/professorService';
import type { Department, Professor } from '../types/professor';

export default function ProfessorDetail() {
  const { id } = useParams(); const navigate = useNavigate(); const location = useLocation();
  const notice = (location.state as { notice?: string } | null)?.notice;
  const professorId = Number(id); const validId = Number.isInteger(professorId) && professorId > 0;
  const [professor, setProfessor] = useState<Professor | null>(null);
  const [department, setDepartment] = useState<Department | null>(null);
  const [loading, setLoading] = useState(true); const [error, setError] = useState('');
  const [departmentError, setDepartmentError] = useState(''); const [notFound, setNotFound] = useState(false); const [retry, setRetry] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    async function load() {
      setLoading(true); setError(''); setDepartmentError(''); setNotFound(false);
      if (!validId) { setNotFound(true); setError('O identificador informado não é válido.'); setLoading(false); return; }
      try {
        const item = await getProfessor(professorId, controller.signal);
        if (controller.signal.aborted) return;
        setProfessor(item);
        try {
          const departments = await getDepartments(controller.signal);
          if (!controller.signal.aborted) {
            const related = departments.find((entry) => entry.id === item.departamento) ?? null;
            setDepartment(related);
            if (!related) setDepartmentError('O departamento associado não foi localizado na lista disponível.');
          }
        } catch (err) { if (!controller.signal.aborted) setDepartmentError(err instanceof Error ? err.message : 'Não foi possível recuperar os departamentos.'); }
      } catch (err) {
        if (controller.signal.aborted) return;
        const status = (err as Error & { status?: number }).status; setNotFound(status === 404);
        setError(err instanceof Error ? err.message : 'Não foi possível carregar o professor.');
      } finally { if (!controller.signal.aborted) setLoading(false); }
    }
    void load(); return () => controller.abort();
  }, [professorId, validId, retry]);

  if (loading) return <main className="page-content"><div className="form-state"><LoaderCircle className="spin" size={24}/> Carregando professor e departamento...</div></main>;
  if (error || !professor) return <main className="page-content"><div className="detail-state state-message error-state"><strong>{notFound ? 'Professor não encontrado' : 'Não foi possível carregar este professor.'}</strong><p>{error || 'O registro solicitado não está disponível.'}</p><div className="detail-state-actions">{!notFound && <button className="button-secondary" onClick={() => setRetry((v) => v + 1)}><RefreshCw size={14}/> Tentar novamente</button>}<button className="button-primary" onClick={() => navigate('/professores')}><ArrowLeft size={15}/> Voltar à listagem</button></div></div></main>;

  return <main className="page-content professor-detail-page">
    <div className="form-page-heading student-page-heading"><div><span className="eyebrow">ACERVO ACADÊMICO · IDENTIFICAÇÃO</span><h1>Visualização do professor</h1><p>Consulte os dados cadastrais e o departamento relacionado.</p></div><div className="detail-header-actions"><button type="button" className="button-secondary" onClick={() => navigate('/professores')}><ArrowLeft size={15}/> Voltar à listagem</button></div></div>
    {notice && <div className="form-alert success-state student-success-notice" role="status">{notice}</div>}
    <section className="student-profile-card"><div className="student-profile-top"><Users size={21}/><span>DADOS DO PROFESSOR</span><span className="document-form-line"/></div><div className="student-profile-body"><div className="student-profile-main"><span className="student-card-eyebrow">NOME DO PROFESSOR</span><h2>{professor.nome}</h2></div><button type="button" className="button-primary detail-edit-button" onClick={() => navigate(`/professores/${professor.id}/editar`)}><Pencil size={15}/> Editar Professor</button></div></section>
    <section className="student-profile-card course-profile-card"><div className="student-profile-top"><Building2 size={21}/><span>DADOS DO DEPARTAMENTO</span><span className="document-form-line"/></div>{department ? <div className="course-profile-body"><h2>{department.nome}</h2><div className="course-profile-meta"><span><small>SIGLA</small><strong>{department.sigla}</strong></span></div></div> : <div className="student-course-unavailable"><strong>Dados do departamento indisponíveis</strong><p>{departmentError || 'Não foi possível resolver o departamento associado.'}</p><button className="button-secondary" onClick={() => setRetry((v) => v + 1)}><RefreshCw size={14}/> Tentar novamente</button></div>}</section>
  </main>;
}
