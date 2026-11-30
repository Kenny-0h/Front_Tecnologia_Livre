import { useEffect, useMemo, useState } from 'react';
import type { FormEvent } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, BookOpen, FileUp, Save, X, LoaderCircle, CheckCircle2 } from 'lucide-react';
import ParticipantPicker from '../components/tccs/ParticipantPicker';
import { getAluno, getProfessor, getTCC, saveTCC } from '../services/tccFormService';
import type { Aluno, Professor } from '../types/entities';
import type { TCCDetail, TCCPayload } from '../types/tccForm';

type Person = Aluno | Professor;
type PeopleState = { aluno: Aluno | null; orientador: Professor | null; coorientador: Professor | null; presidente: Professor | null; primeiro_membro: Professor | null; segundo_membro: Professor | null };
const EMPTY_PEOPLE: PeopleState = { aluno: null, orientador: null, coorientador: null, presidente: null, primeiro_membro: null, segundo_membro: null };
const STATUSES = [{value:'0',label:'Em Elaboração'},{value:'1',label:'Enviado'},{value:'2',label:'Aprovado'},{value:'3',label:'Reprovado'}];
const TYPES = [{value:'MONOGRAFIA',label:'Monografia'},{value:'RELATORIO_ESTAGIO',label:'Relatório de Estágio'},{value:'RELATORIO_TECNICO',label:'Relatório Técnico'},{value:'ARTIGO',label:'Artigo'}];
const LANGUAGES = [{value:'PT',label:'Português'},{value:'EN',label:'Inglês'}];
const SEMESTERS = ['2020/1','2020/2','2021/1','2021/2','2022/1','2022/2','2023/1','2023/2','2024/1','2024/2','2025/1','2025/2','2026/1'];
const REQUIRED_PEOPLE: (keyof PeopleState)[] = ['aluno','orientador','presidente','primeiro_membro','segundo_membro'];

export default function TCCForm() {
  const { id } = useParams();
  const editId = id ? Number(id) : undefined;
  const editing = Number.isInteger(editId) && Number(editId) > 0;
  const navigate = useNavigate();
  const [loading, setLoading] = useState(Boolean(editing));
  const [saving, setSaving] = useState(false);
  const [loadError, setLoadError] = useState('');
  const [apiError, setApiError] = useState('');
  const [fieldErrors, setFieldErrors] = useState<Record<string,string>>({});
  const [success, setSuccess] = useState('');
  const [titulo, setTitulo] = useState('');
  const [resumo, setResumo] = useState('');
  const [keywords, setKeywords] = useState<string[]>([]);
  const [keywordDraft, setKeywordDraft] = useState('');
  const [tipo, setTipo] = useState('');
  const [idioma, setIdioma] = useState('');
  const [status, setStatus] = useState('0');
  const [semester, setSemester] = useState('');
  const [people, setPeople] = useState<PeopleState>(EMPTY_PEOPLE);
  const [file, setFile] = useState<File | null>(null);
  const [currentFile, setCurrentFile] = useState<string | null>(null);
  const [currentFileName, setCurrentFileName] = useState('');

  const keywordString = useMemo(() => [...keywords, keywordDraft.trim()].filter(Boolean).join(', '), [keywords, keywordDraft]);
  const keywordLength = keywordString.length;

  useEffect(() => {
    if (!editing || !editId) return;
    const controller = new AbortController();
    setLoading(true); setLoadError('');
    getTCC(editId, controller.signal).then(async (tcc: TCCDetail) => {
      setTitulo(tcc.titulo ?? ''); setResumo(tcc.resumo ?? '');
      setKeywords((tcc.palavras_chave ?? '').split(',').map((v) => v.trim()).filter(Boolean));
      setTipo(tcc.tipo); setIdioma(tcc.idioma); setStatus(tcc.status);
      setSemester(tcc.semestre_letivo_defesa ?? ''); setCurrentFile(tcc.arquivo ?? null);
      setCurrentFileName(tcc.arquivo ? tcc.arquivo.split('/').pop() ?? 'Arquivo associado' : '');
      const [aluno, orientador, coorientador, presidente, primeiro_membro, segundo_membro] = await Promise.all([
        getAluno(tcc.aluno, controller.signal), getProfessor(tcc.orientador, controller.signal),
        tcc.coorientador ? getProfessor(tcc.coorientador, controller.signal) : Promise.resolve(null),
        getProfessor(tcc.presidente, controller.signal), getProfessor(tcc.primeiro_membro, controller.signal),
        getProfessor(tcc.segundo_membro, controller.signal),
      ]);
      if (!controller.signal.aborted) setPeople({ aluno, orientador, coorientador, presidente, primeiro_membro, segundo_membro });
    }).catch((err: unknown) => {
      if (!(err instanceof Error && err.name === 'AbortError')) setLoadError(err instanceof Error ? err.message : 'Não foi possível carregar o TCC.');
    }).finally(() => { if (!controller.signal.aborted) setLoading(false); });
    return () => controller.abort();
  }, [editing, editId]);

  function updatePerson(key: keyof PeopleState, person: Person | null) {
    setPeople((old) => ({ ...old, [key]: person }));
    setFieldErrors((old) => ({ ...old, [key]: '' }));
  }
  function commitKeyword(value: string) {
    const term = value.trim();
    if (!term) return true;
    const next = [...keywords, term];
    if (next.join(', ').length > 255) return false;
    setKeywords(next); setKeywordDraft(''); setFieldErrors((old) => ({ ...old, palavras_chave: '' })); return true;
  }
  function changeKeyword(value: string) {
    if (!value.includes(',')) { setKeywordDraft(value); return; }
    const parts = value.split(',');
    const complete = parts.slice(0, -1).map((v) => v.trim()).filter(Boolean);
    const next = [...keywords, ...complete];
    const draft = parts[parts.length - 1];
    if ([...next, draft.trim()].filter(Boolean).join(', ').length <= 255) {
      setKeywords(next); setKeywordDraft(draft);
      setFieldErrors((old) => ({ ...old, palavras_chave: '' }));
    } else {
      setFieldErrors((old) => ({ ...old, palavras_chave: 'Limite de 255 caracteres atingido.' }));
    }
  }
  function removeKeyword(index: number) { setKeywords((old) => old.filter((_, i) => i !== index)); }
  function validate() {
    const errors: Record<string,string> = {};
    if (!titulo.trim()) errors.titulo = 'Informe o título do trabalho.';
    if (titulo.length > 255) errors.titulo = 'O título deve ter no máximo 255 caracteres.';
    if (!tipo) errors.tipo = 'Selecione o tipo do trabalho.';
    if (!idioma) errors.idioma = 'Selecione o idioma do trabalho.';
    REQUIRED_PEOPLE.forEach((key) => { if (!people[key]) errors[key] = 'Selecione este participante.'; });
    if (keywordLength > 255) errors.palavras_chave = 'As palavras-chave devem totalizar no máximo 255 caracteres.';
    setFieldErrors(errors); return Object.keys(errors).length === 0;
  }
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); setApiError(''); setSuccess('');
    const finalKeywords = [...keywords, keywordDraft.trim()].filter(Boolean).join(', ');
    if (!validate()) { setFieldErrors((old) => ({ ...old, palavras_chave: finalKeywords.length > 255 ? 'As palavras-chave devem totalizar no máximo 255 caracteres.' : old.palavras_chave })); return; }
    const payload: TCCPayload = {
      titulo: titulo.trim(), resumo, palavras_chave: finalKeywords, tipo, idioma, status,
      aluno: people.aluno!.id, orientador: people.orientador!.id,
      coorientador: people.coorientador?.id ?? null, presidente: people.presidente!.id,
      primeiro_membro: people.primeiro_membro!.id, segundo_membro: people.segundo_membro!.id,
      semestre_letivo_defesa: semester || null,
    };
    setSaving(true);
    try {
      await saveTCC(payload, file, editing ? editId : undefined);
      setSuccess(editing ? 'As alterações do TCC foram salvas.' : 'O TCC foi cadastrado com sucesso.');
      window.setTimeout(() => navigate('/tccs'), 900);
    } catch (err) {
      const error = err as Error & { data?: Record<string, unknown> };
      setApiError(error.message || 'Não foi possível salvar o trabalho.');
      if (error.data && typeof error.data === 'object') {
        const mapped: Record<string,string> = {};
        Object.entries(error.data).forEach(([key,value]) => { mapped[key] = Array.isArray(value) ? String(value[0]) : String(value); });
        setFieldErrors((old) => ({ ...old, ...mapped }));
      }
    } finally { setSaving(false); }
  }

  if (loading) return <main className="page-content tcc-form-page"><div className="form-state"><LoaderCircle className="spin" size={25}/> Carregando dados do trabalho...</div></main>;
  if (loadError) return <main className="page-content tcc-form-page"><div className="state-message error-state"><strong>Não foi possível abrir este TCC.</strong><p>{loadError}</p><button className="button-secondary" onClick={() => navigate('/tccs')}>Voltar à listagem</button></div></main>;

  return <main className="page-content tcc-form-page">
    <div className="form-page-heading">
      <div><span className="eyebrow">ACERVO ACADÊMICO · {editing ? 'EDIÇÃO' : 'NOVO REGISTRO'}</span><h1>{editing ? 'Editar trabalho acadêmico' : 'Cadastrar novo TCC'}</h1><p>{editing ? 'Revise as informações e atualize o registro do trabalho.' : 'Preencha as informações para compor o registro acadêmico.'}</p></div>
      <button type="button" className="button-secondary back-button" onClick={() => navigate('/tccs')}><ArrowLeft size={16}/> Voltar à listagem</button>
    </div>
    <form className="tcc-form-document" onSubmit={submit} noValidate>
      <div className="document-form-top"><BookOpen size={21}/><span>REGISTRO DE TRABALHO DE CONCLUSÃO DE CURSO</span><span className="document-form-line"/></div>
      <section className="form-section">
        <span className="form-section-number">01 · IDENTIFICAÇÃO</span>
        <label className="form-label" htmlFor="titulo">Título do trabalho <b className="required-mark">*</b></label>
        <input id="titulo" className={`form-input title-input ${fieldErrors.titulo ? 'input-error' : ''}`} value={titulo} maxLength={255} onChange={(e) => setTitulo(e.target.value)} placeholder="Digite o título completo do trabalho" />
        <div className="field-meta"><span className="field-error">{fieldErrors.titulo}</span><span>{titulo.length}/255 caracteres</span></div>
      </section>
      <section className="form-section">
        <span className="form-section-number">02 · AUTORIA E BANCA</span>
        <div className="participants-grid">
          <ParticipantPicker kind="aluno" label="Aluno" required selected={people.aluno} onSelect={(p) => updatePerson('aluno',p as Aluno | null)}/>
          <ParticipantPicker kind="professor" label="Orientador" required selected={people.orientador} onSelect={(p) => updatePerson('orientador',p as Professor | null)}/>
          <ParticipantPicker kind="professor" label="Coorientador" selected={people.coorientador} onSelect={(p) => updatePerson('coorientador',p as Professor | null)}/>
          <ParticipantPicker kind="professor" label="Presidente da banca" required selected={people.presidente} onSelect={(p) => updatePerson('presidente',p as Professor | null)}/>
          <ParticipantPicker kind="professor" label="Primeiro membro da banca" required selected={people.primeiro_membro} onSelect={(p) => updatePerson('primeiro_membro',p as Professor | null)}/>
          <ParticipantPicker kind="professor" label="Segundo membro da banca" required selected={people.segundo_membro} onSelect={(p) => updatePerson('segundo_membro',p as Professor | null)}/>
        </div>
        {REQUIRED_PEOPLE.map((key) => fieldErrors[key] && <p className="field-error participant-error" key={key}>{fieldErrors[key]}</p>)}
      </section>
      <section className="form-section">
        <span className="form-section-number">03 · APRESENTAÇÃO</span>
        <label className="form-label" htmlFor="resumo">Resumo</label>
        <textarea id="resumo" className="form-textarea" rows={7} value={resumo} onChange={(e) => setResumo(e.target.value)} placeholder="Apresente uma síntese dos objetivos, metodologia e principais resultados do trabalho."/>
        <div className="field-meta"><span>O resumo não possui limite de caracteres definido pelo modelo.</span><span>{resumo.length} caracteres</span></div>
      </section>
      <section className="form-section">
        <span className="form-section-number">04 · INDEXAÇÃO</span>
        <label className="form-label" htmlFor="keywords">Palavras-chave</label>
        <div className="keyword-editor">
          {keywords.map((word,index) => <span className="keyword-chip" key={`${word}-${index}`}>{word}<button type="button" onClick={() => removeKeyword(index)} aria-label={`Remover ${word}`}><X size={13}/></button></span>)}
          <input id="keywords" value={keywordDraft} onChange={(e) => changeKeyword(e.target.value)} onBlur={() => commitKeyword(keywordDraft)} onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); commitKeyword(keywordDraft); } if (e.key === 'Backspace' && !keywordDraft && keywords.length) removeKeyword(keywords.length-1); }} placeholder={keywords.length ? 'Digite outra palavra-chave e use vírgula...' : 'Digite palavras-chave separadas por vírgula...'} />
        </div>
        <div className="field-meta"><span className="field-error">{fieldErrors.palavras_chave}</span><span>{keywordLength}/255 caracteres</span></div>
      </section>
      <section className="form-section classification-section">
        <span className="form-section-number">05 · CLASSIFICAÇÃO DO TRABALHO</span>
        <RadioGroup title="Status" name="status" value={status} onChange={setStatus} options={STATUSES}/>
        <RadioGroup title="Tipo de trabalho" name="tipo" value={tipo} onChange={setTipo} options={TYPES}/>{fieldErrors.tipo && <p className="field-error">{fieldErrors.tipo}</p>}
        <RadioGroup title="Idioma" name="idioma" value={idioma} onChange={setIdioma} options={LANGUAGES}/>{fieldErrors.idioma && <p className="field-error">{fieldErrors.idioma}</p>}
        <RadioGroup title="Semestre letivo de defesa" name="semester" value={semester} onChange={setSemester} options={SEMESTERS.map((v) => ({value:v,label:v}))} optional/>
      </section>
      <section className="form-section">
        <span className="form-section-number">06 · ARQUIVO DO TRABALHO</span>
        {currentFile && <div className="current-file"><FileUp size={18}/><span><strong>Arquivo associado</strong><small>{currentFileName}</small></span><a href={currentFile.startsWith('http') ? currentFile : `${(import.meta.env.VITE_API_BASE_URL ?? '').replace(/\/$/, '')}${currentFile}`} target="_blank" rel="noreferrer">Abrir arquivo</a></div>}
        <label className="upload-zone"><FileUp size={23}/><strong>{file ? file.name : currentFile ? 'Selecionar um arquivo para substituir' : 'Selecionar arquivo do trabalho'}</strong><span>{file ? 'Novo arquivo selecionado' : 'Selecione um arquivo no seu dispositivo (opcional)'}</span><input type="file" onChange={(e) => setFile(e.target.files?.[0] ?? null)}/></label>
        {file && <button type="button" className="text-action remove-file" onClick={() => setFile(null)}>Remover novo arquivo selecionado</button>}
      </section>
      {apiError && <div className="form-alert error-state" role="alert">{apiError}</div>}
      {success && <div className="form-alert success-state" role="status"><CheckCircle2 size={18}/>{success}</div>}
      <footer className="form-actions"><button type="button" className="button-secondary" onClick={() => navigate('/tccs')} disabled={saving}>Cancelar</button><button type="submit" className="button-primary save-button" disabled={saving}>{saving ? <><LoaderCircle className="spin" size={16}/> Salvando...</> : <><Save size={16}/> Salvar trabalho</>}</button></footer>
    </form>
  </main>;
}

function RadioGroup({title,name,value,onChange,options,optional=false}:{title:string;name:string;value:string;onChange:(v:string)=>void;options:{value:string;label:string}[];optional?:boolean}) {
  return <fieldset className="radio-group"><legend>{title}{optional && <small> · Opcional</small>}</legend><div className="radio-options">{options.map((option) => <label className={`radio-option ${value===option.value?'selected':''}`} key={option.value}><input type="radio" name={name} value={option.value} checked={value===option.value} onChange={() => onChange(option.value)}/><span className="radio-indicator"/>{option.label}</label>)}{optional && <label className={`radio-option ${!value?'selected':''}`}><input type="radio" name={name} value="" checked={!value} onChange={() => onChange('')}/><span className="radio-indicator"/>Não definido</label>}</div></fieldset>;
}
