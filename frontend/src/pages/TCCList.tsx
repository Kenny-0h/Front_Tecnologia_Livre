import { Search, BookOpen, RefreshCw, Plus } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import TCCDocument from '../components/tccs/TCCDocument';
import { getTCCs } from '../services/tccService';
import type { TCC } from '../types/tcc';

export default function TCCList() {
  const navigate = useNavigate();
  const [searchInput, setSearchInput] = useState('');
  const [search, setSearch] = useState('');
  const [tccs, setTccs] = useState<TCC[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    const timeout = window.setTimeout(() => setSearch(searchInput.trim()), 350);
    return () => window.clearTimeout(timeout);
  }, [searchInput]);

  useEffect(() => {
    const controller = new AbortController();
    setLoading(true);
    setError(null);
    getTCCs(search, controller.signal)
      .then((items) => { setTccs(items); })
      .catch((err: unknown) => {
        if (err instanceof Error && err.name === 'AbortError') return;
        setError(err instanceof Error ? err.message : 'Ocorreu um erro inesperado ao carregar os trabalhos.');
      })
      .finally(() => { if (!controller.signal.aborted) setLoading(false); });
    return () => controller.abort();
  }, [search, reloadKey]);

  function retry() { setReloadKey((value) => value + 1); }

  return (
    <main className="page-content tcc-list-page">
      <div className="page-heading tcc-list-heading">
        <div><span className="eyebrow">ACERVO ACADÊMICO</span><h1>Trabalhos de Conclusão de Curso</h1><p>Consulte os trabalhos registrados no sistema.</p></div>
        <button type="button" className="button-primary create-tcc-button" onClick={() => navigate("/tccs/novo")}><Plus size={16}/> Cadastrar TCC</button>
        {!loading && !error && <span className="tcc-result-count">{tccs.length} {tccs.length === 1 ? 'trabalho encontrado' : 'trabalhos encontrados'}</span>}
      </div>

      <section className="tcc-search-section" aria-label="Busca de trabalhos">
        <label className="tcc-search-box">
          <Search size={20} aria-hidden="true" />
          <input
            type="search"
            value={searchInput}
            onChange={(event) => setSearchInput(event.target.value)}
            placeholder="Buscar por título ou resumo..."
            aria-label="Buscar TCCs por título ou resumo"
          />
          {searchInput && <button type="button" className="clear-search" onClick={() => setSearchInput('')} aria-label="Limpar busca">×</button>}
        </label>
        <p className="search-helper">A busca considera o título e o resumo dos trabalhos.</p>
      </section>

      <section className="tcc-results" aria-label="Lista de TCCs" aria-busy={loading}>
        {loading && <div className="tcc-loading-list" aria-label="Carregando trabalhos">
          {[1, 2, 3].map((item) => <div className="tcc-skeleton" key={item}><span className="skeleton skeleton-line" /><span className="skeleton skeleton-title" /><span className="skeleton skeleton-line" /><span className="skeleton skeleton-summary" /></div>)}
        </div>}
        {!loading && error && <div className="state-message error-state tcc-state"><strong>Não foi possível carregar os trabalhos.</strong><p>{error}</p><button className="button-primary retry-button" onClick={retry}><RefreshCw size={14} /> Tentar novamente</button></div>}
        {!loading && !error && tccs.length === 0 && <div className="tcc-empty-state"><span className="tcc-empty-icon"><BookOpen size={25} /></span><strong>{search ? 'Nenhum TCC encontrado' : 'Ainda não há TCCs cadastrados'}</strong><p>{search ? 'Tente buscar por outro título ou trecho do resumo.' : 'Os trabalhos cadastrados serão apresentados aqui.'}</p></div>}
        {!loading && !error && tccs.length > 0 && <div className="tcc-document-stack">{tccs.map((tcc, index) => <TCCDocument key={tcc.id} tcc={tcc} index={index + 1} />)}</div>}
      </section>
    </main>
  );
}
