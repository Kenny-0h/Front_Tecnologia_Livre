import { useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Building2, Landmark, LoaderCircle, Save } from 'lucide-react';
import type { ApiRequestError } from '../services/apiClient';
import { getAcademicUnits } from '../services/academicUnitService';
import { createDepartment, getDepartment, updateDepartment } from '../services/departmentService';
import type { AcademicUnit } from '../types/academicUnit';

export default function DepartmentForm() {
  const { id } = useParams();
  const navigate = useNavigate();
  const editing = Boolean(id);
  const departmentId = Number(id);

  const [name, setName] = useState('');
  const [acronym, setAcronym] = useState('');
  const [unitId, setUnitId] = useState('');
  const [units, setUnits] = useState<AcademicUnit[]>([]);
  const [associatedUnit, setAssociatedUnit] = useState<AcademicUnit | null>(null);
  const [unitError, setUnitError] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [notFound, setNotFound] = useState(false);

  useEffect(() => {
    const controller = new AbortController();
    async function load() {
      setLoading(true); setError(''); setUnitError(''); setFieldErrors({}); setNotFound(false);
      try {
        if (editing) {
          if (!Number.isInteger(departmentId) || departmentId <= 0) {
            throw Object.assign(new Error('O identificador informado não é válido.'), { status: 404 });
          }
          const department = await getDepartment(departmentId, controller.signal);
          if (controller.signal.aborted) return;
          setName(department.nome); setAcronym(department.sigla); setUnitId(String(department.unidade_academica));
          try {
            const available = await getAcademicUnits(controller.signal);
            if (controller.signal.aborted) return;
            setUnits(available);
            const related = available.find((u) => u.id === department.unidade_academica) ?? null;
            setAssociatedUnit(related);
            if (!related) setUnitError('A unidade acadêmica associada não foi localizada.');
          } catch (err) {
            if (!controller.signal.aborted) setUnitError(err instanceof Error ? err.message : 'Não foi possível carregar a unidade acadêmica.');
          }
        } else {
          setName(''); setAcronym(''); setUnitId(''); setAssociatedUnit(null);
          try {
            const available = await getAcademicUnits(controller.signal);
            if (controller.signal.aborted) return;
            setUnits(available);
            if (available.length === 0) setUnitError('Não existem unidades acadêmicas cadastradas para selecionar.');
          } catch (err) {
            if (!controller.signal.aborted) { setUnits([]); setUnitError(err instanceof Error ? err.message : 'Não foi possível carregar as unidades acadêmicas.'); }
          }
        }
      } catch (err) {
        if (controller.signal.aborted) return;
        setNotFound((err as ApiRequestError).status === 404);
        setError(err instanceof Error ? err.message : 'Não foi possível carregar os dados necessários.');
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    }
    void load();
    return () => controller.abort();
  }, [editing, departmentId]);

  const selectedUnit = editing ? associatedUnit : units.find((u) => String(u.id) === unitId) ?? null;

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(''); setFieldErrors({});
    const trimmedName = name.trim();
    const trimmedAcronym = acronym.trim();
    const next: Record<string, string> = {};

    if (!trimmedName) next.nome = 'Informe o nome do departamento.';
    else if (trimmedName.length > 255) next.nome = 'Máximo de 255 caracteres.';
    if (!trimmedAcronym) next.sigla = 'Informe a sigla do departamento.';
    else if (trimmedAcronym.length > 10) next.sigla = 'Máximo de 10 caracteres.';
    if (!editing && (!unitId || !selectedUnit)) next.unidade_academica = 'Selecione uma unidade acadêmica válida.';

    if (Object.keys(next).length > 0) {
      setFieldErrors(next);
      setError('Revise os campos obrigatórios destacados abaixo.');
      return;
    }

    setSaving(true);
    try {
      if (editing) {
        await updateDepartment(departmentId, { nome: trimmedName, sigla: trimmedAcronym });
        navigate(`/departamentos/${departmentId}`, { state: { notice: 'Dados do departamento atualizados com sucesso.' } });
      } else {
        const created = await createDepartment({ nome: trimmedName, sigla: trimmedAcronym, unidade_academica: Number(unitId) });
        navigate(`/departamentos/${created.id}`, { state: { notice: 'Departamento cadastrado com sucesso.' } });
      }
    } catch (err) {
      const apiErr = err as ApiRequestError;
      if (apiErr.fieldErrors) setFieldErrors(apiErr.fieldErrors);
      setError(err instanceof Error ? err.message : 'Não foi possível salvar os dados do departamento.');
    } finally {
      setSaving(false);
    }
  }

  if (loading) return <main className="page-content"><div className="form-state"><LoaderCircle className="spin" size={24} /> {editing ? 'Carregando departamento e unidade...' : 'Carregando unidades acadêmicas...'}</div></main>;
  if (notFound) {
    return (
      <main className="page-content">
        <div className="detail-state state-message error-state">
          <strong>Departamento não encontrado</strong><p>{error}</p>
          <button type="button" className="button-primary" onClick={() => navigate('/departamentos')}><ArrowLeft size={15} /> Voltar à listagem</button>
        </div>
      </main>
    );
  }

  return (
    <main className="page-content student-form-page professor-form-page">
      <div className="form-page-heading student-page-heading">
        <div>
          <span className="eyebrow">ACERVO ACADÊMICO · {editing ? 'EDIÇÃO' : 'NOVO REGISTRO'}</span>
          <h1>{editing ? 'Editar departamento' : 'Cadastro de departamento'}</h1>
          <p>{editing ? 'Altere o nome ou a sigla. A unidade acadêmica permanece preservada.' : 'Preencha os dados e selecione a unidade acadêmica.'}</p>
        </div>
        <button type="button" className="button-secondary" onClick={() => navigate(editing ? `/departamentos/${departmentId}` : '/departamentos')} disabled={saving}>
          <ArrowLeft size={15} /> {editing ? 'Cancelar' : 'Voltar à listagem'}
        </button>
      </div>

      <form onSubmit={handleSubmit} noValidate>
        <section className="student-profile-card">
          <div className="student-profile-top"><Building2 size={21} /><span>IDENTIFICAÇÃO DO DEPARTAMENTO</span><span className="document-form-line" /></div>
          <div className="entity-form-stack">
            <label className="student-input-field">
              <span>Nome do departamento <b>*</b></span>
              <input className="form-input student-name-control" type="text" value={name} onChange={(e) => { setName(e.target.value); setFieldErrors((p) => ({ ...p, nome: '' })); }} maxLength={255} required aria-invalid={Boolean(fieldErrors.nome)} placeholder="Informe o nome completo do departamento" />
              <span className="entity-field-footer">{fieldErrors.nome ? <span className="entity-field-error" role="alert">{fieldErrors.nome}</span> : <span />}<small>{name.length}/255</small></span>
            </label>

            <div className="entity-edit-grid-single">
              <label className="student-input-field">
                <span>Sigla <b>*</b></span>
                <input className="form-input" type="text" value={acronym} onChange={(e) => { setAcronym(e.target.value); setFieldErrors((p) => ({ ...p, sigla: '' })); }} maxLength={10} required aria-invalid={Boolean(fieldErrors.sigla)} placeholder="Ex.: DCC" />
                <span className="entity-field-footer">{fieldErrors.sigla ? <span className="entity-field-error" role="alert">{fieldErrors.sigla}</span> : <span />}<small>{acronym.length}/10</small></span>
              </label>
            </div>
          </div>
        </section>

        <section className="student-profile-card course-profile-card">
          <div className="student-profile-top"><Landmark size={21} /><span>UNIDADE ACADÊMICA</span><span className="document-form-line" /></div>
          {!editing && (
            <div className="professor-department-select-wrap">
              <label className="student-input-field">
                <span>Selecionar unidade acadêmica <b>*</b></span>
                <select className="form-input" value={unitId} onChange={(e) => { setUnitId(e.target.value); setFieldErrors((p) => ({ ...p, unidade_academica: '' })); }} required aria-invalid={Boolean(fieldErrors.unidade_academica)} disabled={units.length === 0}>
                  <option value="">Selecione uma unidade acadêmica</option>
                  {units.map((u) => <option key={u.id} value={u.id}>{u.nome} ({u.sigla})</option>)}
                </select>
                {fieldErrors.unidade_academica && <span className="entity-field-error" role="alert">{fieldErrors.unidade_academica}</span>}
              </label>
            </div>
          )}

          {selectedUnit ? (
            <div className="course-profile-body">
              <h2>{selectedUnit.nome}</h2>
              <div className="course-profile-meta"><span><small>SIGLA</small><strong>{selectedUnit.sigla}</strong></span></div>
            </div>
          ) : (
            <div className="student-course-placeholder">
              {editing ? 'Dados da unidade acadêmica indisponíveis.' : 'Selecione uma unidade acadêmica para visualizar sua identificação.'}
            </div>
          )}

          {editing && <p className="student-readonly-note">A unidade acadêmica associada é somente para leitura e será preservada ao salvar.</p>}
          {unitError && <p className="professor-department-warning">{unitError}</p>}
        </section>

        {error && <div className="form-alert error-state" role="alert">{error}</div>}
        <div className="form-actions">
          <button type="button" className="button-secondary" onClick={() => navigate(editing ? `/departamentos/${departmentId}` : '/departamentos')} disabled={saving}>Cancelar</button>
          <button type="submit" className="button-primary" disabled={saving || (!editing && (units.length === 0 || !selectedUnit))}>
            {saving ? <><LoaderCircle className="spin" size={15} /> Salvando...</> : <><Save size={15} /> {editing ? 'Salvar alterações' : 'Salvar cadastro'}</>}
          </button>
        </div>
      </form>
    </main>
  );
}