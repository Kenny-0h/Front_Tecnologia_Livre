import { useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Book, LoaderCircle, Save } from 'lucide-react';
import type { ApiRequestError } from '../services/apiClient';
import { createCourse, getCourse, updateCourse } from '../services/courseService';

export default function CourseForm() {
  const { id } = useParams();
  const navigate = useNavigate();
  const editing = Boolean(id);
  const courseId = Number(id);

  const [name, setName] = useState('');
  const [acronym, setAcronym] = useState('');
  const [code, setCode] = useState('');
  const [loading, setLoading] = useState(editing);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [notFound, setNotFound] = useState(false);

  useEffect(() => {
    if (!editing) {
      setLoading(false); setError(''); setFieldErrors({}); setNotFound(false);
      setName(''); setAcronym(''); setCode('');
      return;
    }
    const controller = new AbortController();
    async function load() {
      setLoading(true); setError(''); setFieldErrors({}); setNotFound(false);
      if (!Number.isInteger(courseId) || courseId <= 0) {
        setNotFound(true); setError('O identificador informado não é válido.'); setLoading(false); return;
      }
      try {
        const course = await getCourse(courseId, controller.signal);
        if (controller.signal.aborted) return;
        setName(course.nome); setAcronym(course.sigla); setCode(course.codigo);
      } catch (err) {
        if (controller.signal.aborted) return;
        setNotFound((err as ApiRequestError).status === 404);
        setError(err instanceof Error ? err.message : 'Não foi possível carregar os dados do curso.');
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    }
    void load();
    return () => controller.abort();
  }, [editing, courseId]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(''); setFieldErrors({});
    const trimmedName = name.trim();
    const trimmedAcronym = acronym.trim();
    const trimmedCode = code.trim();
    const next: Record<string, string> = {};

    if (!trimmedName) next.nome = 'Informe o nome do curso.';
    else if (trimmedName.length > 255) next.nome = 'Máximo de 255 caracteres.';
    if (!trimmedAcronym) next.sigla = 'Informe a sigla do curso.';
    else if (trimmedAcronym.length > 10) next.sigla = 'Máximo de 10 caracteres.';
    if (!trimmedCode) next.codigo = 'Informe o código do curso.';
    else if (trimmedCode.length > 50) next.codigo = 'Máximo de 50 caracteres.';

    if (Object.keys(next).length > 0) {
      setFieldErrors(next);
      setError('Revise os campos obrigatórios destacados abaixo.');
      return;
    }

    setSaving(true);
    try {
      const payload = { nome: trimmedName, sigla: trimmedAcronym, codigo: trimmedCode };
      if (editing) {
        await updateCourse(courseId, payload);
        navigate(`/cursos/${courseId}`, { state: { notice: 'Dados do curso atualizados com sucesso.' } });
      } else {
        const created = await createCourse(payload);
        navigate(`/cursos/${created.id}`, { state: { notice: 'Curso cadastrado com sucesso.' } });
      }
    } catch (err) {
      const apiErr = err as ApiRequestError;
      if (apiErr.fieldErrors) setFieldErrors(apiErr.fieldErrors);
      setError(err instanceof Error ? err.message : 'Não foi possível salvar os dados do curso.');
    } finally {
      setSaving(false);
    }
  }

  if (loading) return <main className="page-content"><div className="form-state"><LoaderCircle className="spin" size={24} /> Carregando dados do curso...</div></main>;
  if (notFound) {
    return (
      <main className="page-content">
        <div className="detail-state state-message error-state">
          <strong>Curso não encontrado</strong><p>{error}</p>
          <button type="button" className="button-primary" onClick={() => navigate('/cursos')}><ArrowLeft size={15} /> Voltar à listagem</button>
        </div>
      </main>
    );
  }

  return (
    <main className="page-content student-form-page professor-form-page">
      <div className="form-page-heading student-page-heading">
        <div>
          <span className="eyebrow">ACERVO ACADÊMICO · {editing ? 'EDIÇÃO' : 'NOVO REGISTRO'}</span>
          <h1>{editing ? 'Editar curso' : 'Cadastro de curso'}</h1>
          <p>{editing ? 'Altere o nome, a sigla ou o código do curso.' : 'Preencha os dados para registrar um novo curso.'}</p>
        </div>
        <button type="button" className="button-secondary" onClick={() => navigate(editing ? `/cursos/${courseId}` : '/cursos')} disabled={saving}>
          <ArrowLeft size={15} /> {editing ? 'Cancelar' : 'Voltar à listagem'}
        </button>
      </div>

      <form onSubmit={handleSubmit} noValidate>
        <section className="student-profile-card">
          <div className="student-profile-top"><Book size={21} /><span>IDENTIFICAÇÃO DO CURSO</span><span className="document-form-line" /></div>
          <div className="entity-form-stack">
            <label className="student-input-field">
              <span>Nome do curso <b>*</b></span>
              <input className="form-input student-name-control" type="text" value={name} onChange={(e) => { setName(e.target.value); setFieldErrors((p) => ({ ...p, nome: '' })); }} maxLength={255} required aria-invalid={Boolean(fieldErrors.nome)} placeholder="Informe o nome completo do curso" />
              <span className="entity-field-footer">{fieldErrors.nome ? <span className="entity-field-error" role="alert">{fieldErrors.nome}</span> : <span />}<small>{name.length}/255</small></span>
            </label>

            <div className="entity-edit-grid-two">
              <label className="student-input-field">
                <span>Sigla <b>*</b></span>
                <input className="form-input" type="text" value={acronym} onChange={(e) => { setAcronym(e.target.value); setFieldErrors((p) => ({ ...p, sigla: '' })); }} maxLength={10} required aria-invalid={Boolean(fieldErrors.sigla)} placeholder="Ex.: GCC" />
                <span className="entity-field-footer">{fieldErrors.sigla ? <span className="entity-field-error" role="alert">{fieldErrors.sigla}</span> : <span />}<small>{acronym.length}/10</small></span>
              </label>
              <label className="student-input-field">
                <span>Código <b>*</b></span>
                <input className="form-input" type="text" value={code} onChange={(e) => { setCode(e.target.value); setFieldErrors((p) => ({ ...p, codigo: '' })); }} maxLength={50} required aria-invalid={Boolean(fieldErrors.codigo)} placeholder="Ex.: G010" />
                <span className="entity-field-footer">{fieldErrors.codigo ? <span className="entity-field-error" role="alert">{fieldErrors.codigo}</span> : <span />}<small>{code.length}/50</small></span>
              </label>
            </div>
          </div>
        </section>

        {error && <div className="form-alert error-state" role="alert">{error}</div>}
        <div className="form-actions">
          <button type="button" className="button-secondary" onClick={() => navigate(editing ? `/cursos/${courseId}` : '/cursos')} disabled={saving}>Cancelar</button>
          <button type="submit" className="button-primary" disabled={saving}>
            {saving ? <><LoaderCircle className="spin" size={15} /> Salvando...</> : <><Save size={15} /> {editing ? 'Salvar alterações' : 'Salvar cadastro'}</>}
          </button>
        </div>
      </form>
    </main>
  );
}