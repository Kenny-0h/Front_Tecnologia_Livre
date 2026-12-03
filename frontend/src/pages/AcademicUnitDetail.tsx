import { useEffect, useState } from 'react';
import { useLocation, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Landmark, LoaderCircle, Pencil, RefreshCw } from 'lucide-react';
import type { ApiRequestError } from '../services/apiClient';
import { getAcademicUnit } from '../services/academicUnitService';
import type { AcademicUnit } from '../types/academicUnit';

export default function AcademicUnitDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const notice = (location.state as { notice?: string } | null)?.notice;
  const unitId = Number(id);
  const validId = Number.isInteger(unitId) && unitId > 0;

  const [unit, setUnit] = useState<AcademicUnit | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [notFound, setNotFound] = useState(false);
  const [retry, setRetry] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    async function load() {
      setLoading(true); setError(''); setNotFound(false);
      if (!validId) { setNotFound(true); setError('O identificador informado não é válido.'); setLoading(false); return; }
      try {
        const item = await getAcademicUnit(unitId, controller.signal);
        if (!controller.signal.aborted) setUnit(item);
      } catch (err) {
        if (controller.signal.aborted) return;
        setNotFound((err as ApiRequestError).status === 404);
        setError(err instanceof Error ? err.message : 'Não foi possível carregar a unidade acadêmica.');
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    }
    void load();
    return () => controller.abort();
  }, [unitId, validId, retry]);

  if (loading) return <main className="page-content"><div className="form-state"><LoaderCircle className="spin" size={24} /> Carregando unidade acadêmica...</div></main>;
  if (error || !unit) {
    return (
      <main className="page-content">
        <div className="detail-state state-message error-state">
          <strong>{notFound ? 'Unidade Acadêmica não encontrada' : 'Não foi possível carregar esta unidade acadêmica.'}</strong>
          <p>{error || 'O registro solicitado não está disponível.'}</p>
          <div className="detail-state-actions">
            {!notFound && <button type="button" className="button-secondary" onClick={() => setRetry((v) => v + 1)}><RefreshCw size={14} /> Tentar novamente</button>}
            <button type="button" className="button-primary" onClick={() => navigate('/unidades-academicas')}><ArrowLeft size={15} /> Voltar à listagem</button>
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className="page-content student-detail-page">
      <div className="form-page-heading student-page-heading">
        <div>
          <span className="eyebrow">ACERVO ACADÊMICO · IDENTIFICAÇÃO</span>
          <h1>Visualização da unidade acadêmica</h1>
          <p>Consulte os dados cadastrais da unidade acadêmica selecionada.</p>
        </div>
        <div className="detail-header-actions">
          <button type="button" className="button-secondary" onClick={() => navigate('/unidades-academicas')}><ArrowLeft size={15} /> Voltar à listagem</button>
        </div>
      </div>

      {notice && <div className="form-alert success-state student-success-notice" role="status">{notice}</div>}

      <section className="student-profile-card">
        <div className="student-profile-top"><Landmark size={21} /><span>IDENTIFICAÇÃO DA UNIDADE ACADÊMICA</span><span className="document-form-line" /></div>
        <div className="student-profile-body">
          <div className="student-profile-main">
            <span className="student-card-eyebrow">NOME DA UNIDADE ACADÊMICA</span>
            <h2>{unit.nome}</h2>
            <div className="course-profile-meta">
              <span><small>SIGLA</small><strong>{unit.sigla}</strong></span>
            </div>
          </div>
          <button type="button" className="button-primary detail-edit-button" onClick={() => navigate(`/unidades-academicas/${unit.id}/editar`)}>
            <Pencil size={15} /> Editar Unidade Acadêmica
          </button>
        </div>
      </section>
    </main>
  );
}