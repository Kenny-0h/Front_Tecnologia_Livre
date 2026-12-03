import { useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Building2, LoaderCircle, Save, Users } from 'lucide-react';
import { createProfessor, getDepartments, getProfessor, updateProfessor } from '../services/professorService';
import type { Department } from '../types/professor';

export default function ProfessorForm() {
  const { id } = useParams(); const navigate = useNavigate();
  const editing = Boolean(id); const professorId = Number(id);
  const [name, setName] = useState(''); const [departmentId, setDepartmentId] = useState('');
  const [departments, setDepartments] = useState<Department[]>([]); const [departmentError, setDepartmentError] = useState('');
  const [loading, setLoading] = useState(true); const [saving, setSaving] = useState(false);
  const [error, setError] = useState(''); const [notFound, setNotFound] = useState(false);

  useEffect(() => {
    const controller = new AbortController();
    async function load() {
      setLoading(true); setError(''); setDepartmentError(''); setNotFound(false);
      try {
        let currentDepartment: number | null = null;
        if (editing) {
          if (!Number.isInteger(professorId) || professorId <= 0) throw Object.assign(new Error('O identificador informado não é válido.'), { status: 404 });
          const professor = await getProfessor(professorId, controller.signal);
          if (controller.signal.aborted) return;
          setName(professor.nome); currentDepartment = professor.departamento; setDepartmentId(String(professor.departamento));
        }
        const available = await getDepartments(controller.signal);
        if (controller.signal.aborted) return;
        setDepartments(available);
        if (editing && !available.some((item) => item.id === currentDepartment)) setDepartmentError('O departamento associado não foi localizado na lista disponível.');
        if (!editing && available.length === 0) setDepartmentError('Não existem departamentos cadastrados para selecionar.');
      } catch (err) {
        if (controller.signal.aborted) return;
        const status = (err as Error & { status?: number }).status; setNotFound(status === 404);
        setError(err instanceof Error ? err.message : 'Não foi possível carregar os dados necessários.');
      } finally { if (!controller.signal.aborted) setLoading(false); }
    }
    void load(); return () => controller.abort();
  }, [editing, professorId]);

  const selectedDepartment = departments.find((item) => String(item.id) === departmentId) ?? null;

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); setError('');
    if (!name.trim()) { setError('Informe o nome do professor.'); return; }
    if (name.trim().length > 255) { setError('O nome do professor deve ter até 255 caracteres.'); return; }
    if (!departmentId || !selectedDepartment) { setError('Selecione um departamento válido.'); return; }
    setSaving(true);
    try {
      if (editing) {
        await updateProfessor(professorId, { nome: name.trim(), departamento: Number(departmentId) });
        navigate(`/professores/${professorId}`, { state: { notice: 'Dados do professor atualizados com sucesso.' } });
      } else {
        const created = await createProfessor({ nome: name.trim(), departamento: Number(departmentId) });
        navigate(`/professores/${created.id}`, { state: { notice: 'Professor cadastrado com sucesso.' } });
      }
    } catch (err) { setError(err instanceof Error ? err.message : 'Não foi possível salvar os dados do professor.'); }
    finally { setSaving(false); }
  }

  if (loading) return <main className="page-content"><div className="form-state"><LoaderCircle className="spin" size={24}/> {editing ? 'Carregando professor e departamento...' : 'Carregando departamentos...'}</div></main>;
  if (notFound) return <main className="page-content"><div className="detail-state state-message error-state"><strong>Professor não encontrado</strong><p>{error}</p><button className="button-primary" onClick={() => navigate('/professores')}><ArrowLeft size={15}/> Voltar à listagem</button></div></main>;

  return <main className="page-content student-form-page professor-form-page">
    <div className="form-page-heading student-page-heading"><div><span className="eyebrow">ACERVO ACADÊMICO · {editing ? 'EDIÇÃO' : 'NOVO REGISTRO'}</span><h1>{editing ? 'Editar professor' : 'Cadastro de professor'}</h1><p>{editing ? 'Altere o nome e, se necessário, o departamento associado ao professor.' : 'Preencha os dados para registrar um novo professor.'}</p></div><button type="button" className="button-secondary" onClick={() => navigate(editing ? `/professores/${professorId}` : '/professores')} disabled={saving}><ArrowLeft size={15}/>{editing ? 'Cancelar' : 'Voltar à listagem'}</button></div>
    <form onSubmit={handleSubmit} noValidate>
      <section className="student-profile-card"><div className="student-profile-top"><Users size={21}/><span>DADOS DO PROFESSOR</span><span className="document-form-line"/></div><div className="professor-form-fields"><label className="student-input-field">Nome do professor <b>*</b><input className="form-input student-name-control" type="text" value={name} onChange={(event) => setName(event.target.value)} maxLength={255} required placeholder="Informe o nome completo" autoComplete="name"/><small>{name.length}/255 caracteres</small></label></div></section>
      <section className="student-profile-card course-profile-card"><div className="student-profile-top"><Building2 size={21}/><span>DADOS DO DEPARTAMENTO</span><span className="document-form-line"/></div>
        <div className="professor-department-select-wrap"><label className="student-input-field">{editing ? 'Departamento associado' : 'Selecionar departamento'} <b>*</b><select className="form-input" value={departmentId} onChange={(event) => setDepartmentId(event.target.value)} required disabled={departments.length === 0}><option value="">Selecione um departamento</option>{departments.map((item) => <option key={item.id} value={item.id}>{item.nome} ({item.sigla})</option>)}</select></label></div>{selectedDepartment ? <div className="course-profile-body"><h2>{selectedDepartment.nome}</h2><div className="course-profile-meta"><span><small>SIGLA</small><strong>{selectedDepartment.sigla}</strong></span></div></div> : <div className="student-course-placeholder">{editing ? 'Selecione um departamento válido para este professor.' : 'Selecione um departamento para visualizar sua identificação.'}</div>}{departmentError && <p className="professor-department-warning">{departmentError}</p>}
      </section>
      {error && <div className="form-alert error-state" role="alert">{error}</div>}
      <div className="form-actions"><button type="button" className="button-secondary" onClick={() => navigate(editing ? `/professores/${professorId}` : '/professores')} disabled={saving}>Cancelar</button><button type="submit" className="button-primary" disabled={saving || departments.length === 0 || !selectedDepartment}>{saving ? <><LoaderCircle className="spin" size={15}/> Salvando...</> : <><Save size={15}/>{editing ? 'Salvar alterações' : 'Salvar cadastro'}</>}</button></div>
    </form>
  </main>;
}
