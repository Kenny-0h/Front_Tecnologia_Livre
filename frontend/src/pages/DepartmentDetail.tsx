import { useEffect, useState } from 'react';
import { useLocation, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Building2, Landmark, LoaderCircle, Pencil, RefreshCw } from 'lucide-react';
import type { ApiRequestError } from '../services/apiClient';
import { getAcademicUnits } from '../services/academicUnitService';
import { getDepartment } from '../services/departmentService';
import type { AcademicUnit } from '../types/academicUnit';
import type { Department } from '../types/department';

export default function DepartmentDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const notice = (location.state as { notice?: string } | null)?.notice;
  const departmentId = Number(id);
  const validId = Number.isInteger(departmentId) && departmentId > 0;

  const [department, setDepartment] = useState<Department | null>(null);
  const [unit, setUnit] = useState<AcademicUnit | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [unitError, setUnitError] = useState('');
  const [notFound, setNotFound] = useState(false);
  const [retry, setRetry] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    async function load() {
      setLoading(true); setError(''); setUnitError(''); setNotFound(false);
      if (!validId) { setNotFound(true); setError('O identificador informado não é válido.'); setLoading(false); return; }
      try {
        const item = await getDepartment(departmentId, controller.signal);
        if (controller.signal.aborted) return;
        setDepartment(item);
        try {
          const units = await getAcademicUnits(controller.signal, retry > 0);
          if (!controller.signal.aborted) {
            const related = units.find((u) => u.id === item.unidade_academica) ?? null;
            setUnit(related);
            if (!related) setUnitError('A unidade acadêmica associada não foi localizada.');
          }
        } catch (err) {
          if (!controller.signal.aborted) setUnitError(err instanceof Error ? err.message : 'Não foi possível recuperar a unidade acadêmica.');
        }
      } catch (err) {
        if (controller.signal.aborted) return;
        setNotFound((err as ApiRequestError).status === 404);
        setError(err instanceof Error ? err.message : 'Não foi possível carregar o departamento.');
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    }
    void load();
    return () => controller.abort();
  }, [departmentId, validId, retry]);

  if (loading) return <main className="page-content"><div className="form-state"><LoaderCircle className="spin" size={24} /> Carregando departamento e unidade acadêmica...</div></main>;
  if (error || !department) {
    return (
      <main className="page-content">
        <div className="detail-state state-message error-state">
          <strong>{notFound ? 'Departamento não encontrado' : 'Não foi possível carregar este departamento.'}</strong>
          <p>{error || 'O registro solicitado não está disponível.'}</p>
          <div className="detail-state-actions">
            {!notFound && <button type="button" className="button-secondary" onClick={() => setRetry((v) => v + 1)}><RefreshCw size={14} /> Tentar novamente</button>}
            <button type="button" className="button-primary" onClick={() => navigate('/departamentos')}><ArrowLeft size={15} /> Voltar à listagem</button>
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className="page-content professor-detail-page">
      <div className="form-page-heading student-page-heading">
        <div>
          <span className="eyebrow">ACERVO ACADÊMICO · IDENTIFICAÇÃO</span>
          <h1>Visualização do departamento</h1>
          <p>Consulte os dados cadastrais e a unidade acadêmica relacionada.</p>
        </div>
        <div className="detail-header-actions">
          <button type="button" className="button-secondary" onClick={() => navigate('/departamentos')}><ArrowLeft size={15} /> Voltar à listagem</button>
        </div>
      </div>

      {notice && <div className="form-alert success-state student-success-notice" role="status">{notice}</div>}

      <section className="student-profile-card">
        <div className="student-profile-top"><Building2 size={21} /><span>IDENTIFICAÇÃO DO DEPARTAMENTO</span><span className="document-form-line" /></div>
        <div className="student-profile-body">
          <div className="student-profile-main">
            <span className="student-card-eyebrow">NOME DO DEPARTAMENTO</span>
            <h2>{department.nome}</h2>
            <div className="course-profile-meta"><span><small>SIGLA</small><strong>{department.sigla}</strong></span></div>
          </div>
          <button type="button" className="button-primary detail-edit-button" onClick={() => navigate(`/departamentos/${department.id}/editar`)}>
            <Pencil size={15} /> Editar Departamento
          </button>
        </div>
      </section>

      <section className="student-profile-card course-profile-card">
        <div className="student-profile-top"><Landmark size={21} /><span>UNIDADE ACADÊMICA</span><span className="document-form-line" /></div>
        {unit ? (
          <div className="course-profile-body">
            <h2>{unit.nome}</h2>
            <div className="course-profile-meta"><span><small>SIGLA</small><strong>{unit.sigla}</strong></span></div>
          </div>
        ) : (
          <div className="student-course-unavailable">
            <strong>Dados da unidade acadêmica indisponíveis</strong>
            <p>{unitError || 'Não foi possível resolver a unidade acadêmica associada.'}</p>
            <button type="button" className="button-secondary" onClick={() => setRetry((v) => v + 1)}><RefreshCw size={14} /> Tentar novamente</button>
          </div>
        )}
      </section>
    </main>
  );
}