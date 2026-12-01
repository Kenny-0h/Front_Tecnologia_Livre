import { useCallback, useEffect, useState } from 'react';
import type { ReactNode } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, ArrowUpRight, BookOpen, FileText, LoaderCircle, Pencil, RefreshCw, Users } from 'lucide-react';
import { getAluno, getProfessor, getTCC } from '../services/tccFormService';
import type { Aluno, Professor } from '../types/entities';
import type { TCCDetail as TCCRecord } from '../types/tccForm';

type ParticipantNames = {
  aluno: string;
  orientador: string;
  coorientador: string;
  presidente: string;
  primeiro_membro: string;
  segundo_membro: string;
};

const EMPTY_NAMES: ParticipantNames = {
  aluno: 'Carregando...',
  orientador: 'Carregando...',
  coorientador: 'Carregando...',
  presidente: 'Carregando...',
  primeiro_membro: 'Carregando...',
  segundo_membro: 'Carregando...',
};

const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL ?? '').replace(/\/$/, '');

function mediaUrl(path: string) {
  if (/^https?:\/\//i.test(path)) return path;
  return `${API_BASE_URL}${path.startsWith('/') ? '' : '/'}${path}`;
}
function fileName(path: string) {
  try { return decodeURIComponent(path.split('?')[0].split('/').pop() || 'Arquivo do trabalho'); }
  catch { return path.split('/').pop() || 'Arquivo do trabalho'; }
}
function statusClass(status: string) {
  const normalized = status.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  if (normalized.includes('aprovado')) return 'status-approved';
  if (normalized.includes('reprovado')) return 'status-rejected';
  if (normalized.includes('enviado')) return 'status-submitted';
  return 'status-draft';
}
function display(value: string | null | undefined) { return value?.trim() ? value : 'Não informado'; }

export default function TCCDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const recordId = Number(id);
  const validId = Number.isInteger(recordId) && recordId > 0;
  const [record, setRecord] = useState<TCCRecord | null>(null);
  const [people, setPeople] = useState<ParticipantNames>(EMPTY_NAMES);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [notFound, setNotFound] = useState(false);
  const [retryKey, setRetryKey] = useState(0);

  const load = useCallback(async (signal: AbortSignal) => {
    if (!validId) {
      setNotFound(true);
      setError('O identificador informado não é válido.');
      setLoading(false);
      return;
    }
    setLoading(true); setError(''); setNotFound(false);
    try {
      const tcc = await getTCC(recordId, signal);
      if (signal.aborted) return;
      setRecord(tcc);
      const resolved = await Promise.all([
        getAluno(tcc.aluno, signal).then((p: Aluno) => p.nome).catch(() => 'Dado não disponível'),
        getProfessor(tcc.orientador, signal).then((p: Professor) => p.nome).catch(() => 'Dado não disponível'),
        tcc.coorientador ? getProfessor(tcc.coorientador, signal).then((p: Professor) => p.nome).catch(() => 'Dado não disponível') : Promise.resolve('Não informado'),
        getProfessor(tcc.presidente, signal).then((p: Professor) => p.nome).catch(() => 'Dado não disponível'),
        getProfessor(tcc.primeiro_membro, signal).then((p: Professor) => p.nome).catch(() => 'Dado não disponível'),
        getProfessor(tcc.segundo_membro, signal).then((p: Professor) => p.nome).catch(() => 'Dado não disponível'),
      ]);
      if (!signal.aborted) setPeople({ aluno: resolved[0], orientador: resolved[1], coorientador: resolved[2], presidente: resolved[3], primeiro_membro: resolved[4], segundo_membro: resolved[5] });
    } catch (err) {
      if (signal.aborted) return;
      const message = err instanceof Error ? err.message : 'Não foi possível carregar o trabalho.';
      const status = (err as Error & { status?: number }).status;
      setNotFound(status === 404);
      setError(message);
    } finally { if (!signal.aborted) setLoading(false); }
  }, [recordId, validId]);

  useEffect(() => {
    const controller = new AbortController();
    void load(controller.signal);
    return () => controller.abort();
  }, [load, retryKey]);

  if (loading) return <main className="page-content tcc-form-page"><div className="form-state"><LoaderCircle className="spin" size={25}/> Carregando documento e participantes...</div></main>;
  if (error || !record) return <main className="page-content tcc-form-page"><div className="detail-state state-message error-state"><strong>{notFound ? 'TCC não encontrado' : 'Não foi possível carregar este TCC.'}</strong><p>{error || 'O registro solicitado não está disponível.'}</p><div className="detail-state-actions">{!notFound && <button className="button-secondary" onClick={() => setRetryKey((v) => v + 1)}><RefreshCw size={14}/> Tentar novamente</button>}<button className="button-primary" onClick={() => navigate('/tccs')}><ArrowLeft size={15}/> Voltar à listagem</button></div></div></main>;

  const statusLabel = record.status_display || ({ '0': 'Em Elaboração', '1': 'Enviado', '2': 'Aprovado', '3': 'Reprovado' }[record.status] ?? record.status);
  const keywords = (record.palavras_chave || '').split(',').map((item) => item.trim()).filter(Boolean);
  const attachmentUrl = record.arquivo ? mediaUrl(record.arquivo) : '';

  return <main className="page-content tcc-form-page tcc-detail-page">
    <div className="form-page-heading detail-page-heading">
      <div>
        <span className="eyebrow">ACERVO ACADÊMICO · DOCUMENTO</span>
        <h1>Visualização do TCC</h1>
        <p>Consulte as informações registradas para este trabalho.</p>
      </div>

      <div className="detail-header-actions">
        <button type="button" className="button-secondary" onClick={() => navigate('/tccs')}>
          <ArrowLeft size={15} />
          Voltar à listagem
        </button>

        <button type="button" className="button-primary detail-edit-button" onClick={() => navigate(`/tccs/${record.id}/editar`)}>
          <Pencil size={15} />
          Editar TCC
        </button>
      </div>
    </div>
    <article className="tcc-form-document tcc-readonly-document">
      <div className="document-form-top"><BookOpen size={21}/><span>REGISTRO DE TRABALHO DE CONCLUSÃO DE CURSO</span><span className="document-form-line"/></div>
      <section className="form-section detail-identification">
        <span className="form-section-number">01 · IDENTIFICAÇÃO</span>
        <h2 className="detail-title">{record.titulo}</h2>
      </section>
      <section className="form-section">
        <span className="form-section-number">02 · AUTORIA E BANCA</span>
        <div className="detail-participants">
          <DetailField label="Aluno" value={people.aluno}/>
          <DetailField label="Orientador" value={people.orientador}/>
          <DetailField label="Coorientador" value={people.coorientador} muted={people.coorientador === 'Não informado'}/>
          <DetailField label="Presidente da banca" value={people.presidente}/>
          <DetailField label="Primeiro membro da banca" value={people.primeiro_membro}/>
          <DetailField label="Segundo membro da banca" value={people.segundo_membro}/>
        </div>
      </section>
      <section className="form-section">
        <span className="form-section-number">03 · APRESENTAÇÃO</span>
        <h3 className="detail-section-title">Resumo</h3>
        <p className="detail-summary">{display(record.resumo)}</p>
      </section>
      <section className="form-section">
        <span className="form-section-number">04 · INDEXAÇÃO</span>
        <h3 className="detail-section-title">Palavras-chave</h3>
        {keywords.length ? <div className="detail-keywords">{keywords.map((word, index) => <span className="keyword-chip readonly-chip" key={`${word}-${index}`}>{word}</span>)}</div> : <p className="detail-muted">Não informado</p>}
      </section>
      <section className="form-section classification-section">
        <span className="form-section-number">05 · CLASSIFICAÇÃO DO TRABALHO</span>
        <div className="detail-classifications">
          <DetailField label="Status" value={statusLabel}><span className={`tcc-label ${statusClass(statusLabel)}`}>{statusLabel}</span></DetailField>
          <DetailField label="Tipo" value={record.tipo_display || record.tipo}/>
          <DetailField label="Idioma" value={record.idioma_display || record.idioma}/>
          <DetailField label="Semestre letivo de defesa" value={display(record.semestre_letivo_defesa)} muted={!record.semestre_letivo_defesa}/>
        </div>
      </section>
      <section className="form-section detail-file-section">
        <span className="form-section-number">06 · ARQUIVO DO TRABALHO</span>
        {record.arquivo ? <div className="current-file detail-current-file"><FileText size={19}/><span><strong>Arquivo associado</strong><small>{fileName(record.arquivo)}</small></span><a href={attachmentUrl} target="_blank" rel="noreferrer" aria-label={`Abrir arquivo ${fileName(record.arquivo)}`}>Abrir arquivo <ArrowUpRight size={14}/></a></div> : <p className="detail-muted detail-no-file"><FileText size={17}/> Nenhum arquivo anexado</p>}
      </section>
      <div className="detail-document-footer"><Users size={15}/> Informações apresentadas em modo somente leitura.</div>
    </article>
  </main>;
}

function DetailField({ label, value, muted = false, children }: { label: string; value: string; muted?: boolean; children?: ReactNode }) {
  return <div className="detail-field"><span className="detail-field-label">{label}</span>{children || <span className={`detail-field-value ${muted ? 'detail-muted' : ''}`}>{value}</span>}</div>;
}
