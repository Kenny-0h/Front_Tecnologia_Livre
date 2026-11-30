import { useEffect, useState } from 'react';
import { Search, X, RefreshCw, UserRound, LoaderCircle } from 'lucide-react';
import { searchParticipants } from '../../services/tccFormService';
import type { Aluno, Paginated, Professor } from '../../types/entities';

type Person = Aluno | Professor;
interface Props {
  kind: 'aluno' | 'professor'; label: string; required?: boolean;
  selected: Person | null; onSelect: (person: Person | null) => void;
}
function isAluno(person: Person): person is Aluno { return 'matricula' in person; }

export default function ParticipantPicker({ kind, label, required = false, selected, onSelect }: Props) {
  const [open, setOpen] = useState(false);
  const [term, setTerm] = useState('');
  const [debounced, setDebounced] = useState('');
  const [items, setItems] = useState<Person[]>([]);
  const [next, setNext] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [moreLoading, setMoreLoading] = useState(false);
  const [error, setError] = useState('');
  const [retryKey, setRetryKey] = useState(0);

  useEffect(() => {
    const timer = window.setTimeout(() => setDebounced(term.trim()), 300);
    return () => window.clearTimeout(timer);
  }, [term]);

  useEffect(() => {
    if (!open) return;
    if (!debounced) { setItems([]); setNext(null); setLoading(false); setError(''); return; }
    const controller = new AbortController();
    setLoading(true); setError('');
    searchParticipants(kind, debounced, undefined, controller.signal)
      .then((data) => {
        if (Array.isArray(data)) { setItems(data); setNext(null); }
        else { const page = data as Paginated<Person>; setItems(page.results); setNext(page.next); }
      })
      .catch((err: unknown) => { if (!(err instanceof Error && err.name === 'AbortError')) setError(err instanceof Error ? err.message : 'Erro ao pesquisar.'); })
      .finally(() => { if (!controller.signal.aborted) setLoading(false); });
    return () => controller.abort();
  }, [open, kind, debounced, retryKey]);

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => { if (event.key === 'Escape') setOpen(false); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open]);

  async function loadMore() {
    if (!next) return;
    setMoreLoading(true); setError('');
    try {
      const data = await searchParticipants(kind, debounced, next);
      if (Array.isArray(data)) { setItems((old) => [...old, ...data]); setNext(null); }
      else { const page = data as Paginated<Person>; setItems((old) => [...old, ...page.results]); setNext(page.next); }
    } catch (err) { setError(err instanceof Error ? err.message : 'Erro ao carregar mais resultados.'); }
    finally { setMoreLoading(false); }
  }

  const noun = kind === 'aluno' ? 'aluno' : 'professor';
  return <>
    <div className="participant-field">
      <div className="participant-field-copy">
        <span className="form-label">{label}{required && <b className="required-mark"> *</b>}</span>
        <span className={selected ? 'participant-selected' : 'participant-placeholder'}>
          {selected ? `${selected.nome}${isAluno(selected) ? ` · Matrícula ${selected.matricula}` : ''}` : `Nenhum ${noun} selecionado`}
        </span>
      </div>
      <button type="button" className="button-secondary picker-open" onClick={() => { setTerm(''); setDebounced(''); setOpen(true); }}>
        {selected ? 'Substituir' : `Selecionar ${noun}`}
      </button>
      {kind === 'professor' && !required && selected && <button type="button" className="text-action" onClick={() => onSelect(null)}>Remover</button>}
    </div>
    {open && <div className="modal-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) setOpen(false); }}>
      <section className="participant-modal" role="dialog" aria-modal="true" aria-labelledby="picker-title">
        <header className="modal-heading"><div><span className="eyebrow">SELEÇÃO DE PARTICIPANTE</span><h2 id="picker-title">Selecionar {noun}</h2></div><button type="button" className="icon-button" onClick={() => setOpen(false)} aria-label="Fechar"><X size={20}/></button></header>
        <label className="modal-search"><Search size={18}/><input autoFocus value={term} onChange={(e) => setTerm(e.target.value)} placeholder={kind === 'aluno' ? 'Buscar por nome ou matrícula...' : 'Buscar professor por nome...'} /></label>
        <div className="modal-results" aria-live="polite" aria-busy={loading}>
          {loading && <div className="modal-state"><LoaderCircle className="spin" size={20}/> Pesquisando...</div>}
          {!loading && error && <div className="modal-state modal-error"><p>{error}</p><button type="button" className="button-secondary" onClick={() => setRetryKey((v) => v + 1)}> <RefreshCw size={14}/> Tentar novamente</button></div>}
          {!loading && !error && items.length === 0 && <div className="modal-state"><UserRound size={22}/>{debounced ? 'Nenhum resultado encontrado.' : 'Digite para pesquisar participantes.'}</div>}
          {!loading && !error && items.map((person) => <button type="button" className="participant-result" key={person.id} onClick={() => { onSelect(person); setOpen(false); }}>
            <span className="person-avatar"><UserRound size={17}/></span><span><strong>{person.nome}</strong><small>{isAluno(person) ? `Matrícula: ${person.matricula}` : 'Professor'}</small></span><span className="result-select">Selecionar</span>
          </button>)}
          {!loading && !error && next && <button type="button" className="load-more" disabled={moreLoading} onClick={loadMore}>{moreLoading ? 'Carregando...' : 'Carregar mais resultados'}</button>}
        </div>
        <footer className="modal-footer"><button type="button" className="button-secondary" onClick={() => setOpen(false)}>Cancelar</button></footer>
      </section>
    </div>}
  </>;
}
