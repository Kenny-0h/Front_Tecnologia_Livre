import { useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Landmark, LoaderCircle, Save } from 'lucide-react';
import type { ApiRequestError } from '../services/apiClient';
import { createAcademicUnit, getAcademicUnit, updateAcademicUnit } from '../services/academicUnitService';

export default function AcademicUnitForm() {
  const { id } = useParams();
  const navigate = useNavigate();
  const editing = Boolean(id);
  const unitId = Number(id);

  const [name, setName] = useState('');
  const [acronym, setAcronym] = useState('');
  const [loading, setLoading] = useState(editing);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [notFound, setNotFound] = useState(false);

  useEffect(() => {
    if (!editing) {
      setLoading(false); setError(''); setFieldErrors({}); setNotFound(false);
      setName(''); setAcronym('');
      return;
    }
    const controller = new AbortController();
    async function load() {
      setLoading(true); setError(''); setFieldErrors({}); setNotFound(false);
      if (!Number.isInteger(unitId) || unitId <= 0) {
        setNotFound(true); setError('O identificador informado não é válido.'); setLoading(false); return;
      }
      try {
        const unit = await getAcademicUnit(unitId, controller.signal);
        if (controller.signal.aborted) return;
        setName(unit.nome); setAcronym(unit.sigla);
      } catch (err) {
        if (controller.signal.aborted) return;
        setNotFound((err as ApiRequestError).status === 404);
        setError(err instanceof Error ? err.message : 'Não foi possível carregar os dados da unidade acadêmica.');
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    }
    void load();
    return () => controller.abort();
  }, [editing, unitId]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(''); setFieldErrors({});
    const trimmedName = name.trim();
    const trimmedAcronym = acronym.trim();
    const next: Record<string, string> = {};

    if (!trimmedName) next.nome = 'Informe o nome da unidade acadêmica.';
    else if (trimmedName.length > 255) next.nome = 'Máximo de 255 caracteres.';
    if (!trimmedAcronym) next.sigla = 'Informe a sigla da unidade acadêmica.';
    else if (trimmedAcronym.length > 10) next.sigla = 'Máximo de 10 caracteres.';

    if (Object.keys(next).length > 0) {
      setFieldErrors(next);
      setError('Revise os campos obrigatórios destacados abaixo.');
      return;
    }

    setSaving(true);
    try {
      const payload = { nome: trimmedName, sigla: trimmedAcronym };
      if (editing) {
        await updateAcademicUnit(unitId, payload);
        navigate(`/unidades-academicas/${unitId}`, { state: { notice: 'Dados da unidade acadêmica atualizados com sucesso.' } });
      } else {
        const created = await createAcademicUnit(payload);
        navigate(`/unidades-academicas/${created.id}`, { state: { notice: 'Unidade acadêmica cadastrada com sucesso.' } });
      }
    } catch (err) {
      const apiErr = err as ApiRequestError;
      if (apiErr.fieldErrors) setFieldErrors(apiErr.fieldErrors);
      setError(err instanceof Error ? err.message : 'Não foi possível salvar os dados da unidade acadêmica.');
    } finally {
      setSaving(false);
    }
  }

  if (loading) return <main className="page-content"><div className="form-state"><LoaderCircle className="spin" size={24} /> Carregando dados da unidade acadêmica...</div></main>;
  if (notFound) {
    return (
      <main className="page-content">
        <div className="detail-state state-message error-state">
          <strong>Unidade Acadêmica não encontrada</strong><p>{error}</p>
          <button type="button" className="button-primary" onClick={() => navigate('/unidades-academicas')}><ArrowLeft size={15} /> Voltar à listagem</button>
        </div>
      </main>
    );
  }

  return (
    <main className="page-content student-form-page professor-form-page">
      <div className="form-page-heading student-page-heading">
        <div>
          <span className="eyebrow">ACERVO ACADÊMICO · {editing ? 'EDIÇÃO' : 'NOVO REGISTRO'}</span>
          <h1>{editing ? 'Editar unidade acadêmica' : 'Cadastro de unidade acadêmica'}</h1>
          <p>{editing ? 'Altere o nome ou a sigla da unidade acadêmica.' : 'Preencha os dados para registrar uma nova unidade acadêmica.'}</p>
        </div>
        <button type="button" className="button-secondary" onClick={() => navigate(editing ? `/unidades-academicas/${unitId}` : '/unidades-academicas')} disabled={saving}>
          <ArrowLeft size={15} /> {editing ? 'Cancelar' : 'Voltar à listagem'}
        </button>
      </div>

      <form onSubmit={handleSubmit} noValidate>
        <section className="student-profile-card">
          <div className="student-profile-top"><Landmark size={21} /><span>IDENTIFICAÇÃO DA UNIDADE ACADÊMICA</span><span className="document-form-line" /></div>
          <div className="entity-form-stack">
            <label className="student-input-field">
              <span>Nome da unidade acadêmica <b>*</b></span>
              <input className="form-input student-name-control" type="text" value={name} onChange={(e) => { setName(e.target.value); setFieldErrors((p) => ({ ...p, nome: '' })); }} maxLength={255} required aria-invalid={Boolean(fieldErrors.nome)} placeholder="Informe o nome completo da unidade acadêmica" />
              <span className="entity-field-footer">{fieldErrors.nome ? <span className="entity-field-error" role="alert">{fieldErrors.nome}</span> : <span />}<small>{name.length}/255</small></span>
            </label>

            <div className="entity-edit-grid-single">
              <label className="student-input-field">
                <span>Sigla <b>*</b></span>
                <input className="form-input" type="text" value={acronym} onChange={(e) => { setAcronym(e.target.value); setFieldErrors((p) => ({ ...p, sigla: '' })); }} maxLength={10} required aria-invalid={Boolean(fieldErrors.sigla)} placeholder="Ex.: ICET" />
                <span className="entity-field-footer">{fieldErrors.sigla ? <span className="entity-field-error" role="alert">{fieldErrors.sigla}</span> : <span />}<small>{acronym.length}/10</small></span>
              </label>
            </div>
          </div>
        </section>

        {error && <div className="form-alert error-state" role="alert">{error}</div>}
        <div className="form-actions">
          <button type="button" className="button-secondary" onClick={() => navigate(editing ? `/unidades-academicas/${unitId}` : '/unidades-academicas')} disabled={saving}>Cancelar</button>
          <button type="submit" className="button-primary" disabled={saving}>
            {saving ? <><LoaderCircle className="spin" size={15} /> Salvando...</> : <><Save size={15} /> {editing ? 'Salvar alterações' : 'Salvar cadastro'}</>}
          </button>
        </div>
      </form>
    </main>
  );
}