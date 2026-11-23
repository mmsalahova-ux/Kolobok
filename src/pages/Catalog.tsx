import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import { BookCard } from '../components/BookCard';
import { Empty } from '../components/Empty';
import { Lines } from '../components/Lines';
import { FilterIcon, SortIcon, CloseIcon, CheckIcon } from '../components/Icons';
import { allBooks, ages, countries, genres, inCollection, type Book } from '../data/books';
import { art, byId, collections } from '../data/collections';
import { copy } from '../content/copy';
import { pl, rub, tp } from '../lib/tg';
import { useTitle } from '../lib/useTitle';

const MAX_PRICE = Math.max(...allBooks.map((b) => b.price));

function useFilters(fixed?: string) {
  const [sp, setSp] = useSearchParams();
  const f = {
    q: sp.get('q') ?? '',
    collection: fixed ?? sp.get('collection') ?? '',
    country: sp.get('country') ?? '',
    age: sp.get('age') ?? '',
    genre: sp.get('genre') ?? '',
    price: Number(sp.get('price')) || MAX_PRICE,
    stock: sp.get('stock') === '1',
    sort: sp.get('sort') ?? '',
  };
  const set = (k: string, v: string) => {
    const next = new URLSearchParams(sp);
    if (v) next.set(k, v); else next.delete(k);
    setSp(next, { replace: true });
  };
  const reset = () => setSp(new URLSearchParams(), { replace: true });
  const active = [f.q, f.country, f.age, f.genre, f.stock ? '1' : '', f.price < MAX_PRICE ? '1' : '', fixed ? '' : f.collection].filter(Boolean).length;
  return { f, set, reset, active };
}

function apply(f: ReturnType<typeof useFilters>['f']): Book[] {
  const WS = new RegExp('[' + String.fromCharCode(32, 160, 9, 10) + ']+', 'g');
  const norm = (s: string) => s.toLowerCase().split(String.fromCharCode(1105)).join(String.fromCharCode(1077)).replace(WS, ' ').trim();
  const q = norm(f.q);
  let list = allBooks.filter((b) => {
    const hay = norm(`${b.title} ${b.author}`);
    return (
      (!q || hay.includes(q)) &&
      (!f.collection || inCollection(b, f.collection)) &&
      (!f.country || b.tradition === f.country) &&
      (!f.age || b.age === f.age) &&
      (!f.genre || b.genre === f.genre) &&
      b.price <= f.price &&
      (!f.stock || b.inStock)
    );
  });
  if (f.sort === 'asc') list = [...list].sort((a, b) => a.price - b.price);
  if (f.sort === 'desc') list = [...list].sort((a, b) => b.price - a.price);
  if (f.sort === 'az') list = [...list].sort((a, b) => a.title.localeCompare(b.title, 'ru'));
  return list;
}

function Filters({ api, fixed, onDone }: { api: ReturnType<typeof useFilters>; fixed?: string; onDone?: () => void }) {
  const { f, set, reset } = api;
  const all = collections;
  return (
    <form className="filters" onSubmit={(e) => { e.preventDefault(); onDone?.(); }}>
      <label className="field">
        <span>{copy.catalog.q}</span>
        <input type="search" value={f.q} onChange={(e) => set('q', e.target.value)} />
      </label>
      {!fixed && (
        <label className="field">
          <span>{copy.catalog.collection}</span>
          <select value={f.collection} onChange={(e) => set('collection', e.target.value)}>
            <option value="">{copy.catalog.anyF}</option>
            {all.map((c) => <option key={c.id} value={c.id}>{c.title}</option>)}
          </select>
        </label>
      )}
      <label className="field">
        <span>{copy.catalog.country}</span>
        <select value={f.country} onChange={(e) => set('country', e.target.value)}>
          <option value="">{copy.catalog.anyF}</option>
          {countries.map((c) => <option key={c}>{c}</option>)}
        </select>
      </label>
      <label className="field">
        <span>{copy.catalog.age}</span>
        <select value={f.age} onChange={(e) => set('age', e.target.value)}>
          <option value="">{copy.catalog.any}</option>
          {ages.map((a) => <option key={a}>{a}</option>)}
        </select>
      </label>
      <label className="field">
        <span>{copy.catalog.genre}</span>
        <select value={f.genre} onChange={(e) => set('genre', e.target.value)}>
          <option value="">{copy.catalog.any}</option>
          {genres.map((g) => <option key={g}>{g}</option>)}
        </select>
      </label>
      <label className="check">
        <input type="checkbox" checked={f.stock} onChange={(e) => set('stock', e.target.checked ? '1' : '')} />
        <span>{copy.catalog.onlyStock}</span>
      </label>
      <button type="button" className="btn btn--ghost" onClick={reset}>{copy.catalog.reset}</button>
    </form>
  );
}

export function CatalogView({ fixed }: { fixed?: string }) {
  const api = useFilters(fixed);
  const { f, set } = api;
  const [panel, setPanel] = useState(false);
  const [sortOpen, setSortOpen] = useState(false);
  const list = useMemo(() => apply(f), [f.q, f.collection, f.country, f.age, f.genre, f.price, f.stock, f.sort]);
  const sortRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') { setPanel(false); setSortOpen(false); } };
    const onDown = (e: MouseEvent) => { if (sortRef.current && !sortRef.current.contains(e.target as Node)) setSortOpen(false); };
    window.addEventListener('keydown', onKey);
    window.addEventListener('mousedown', onDown);
    return () => { window.removeEventListener('keydown', onKey); window.removeEventListener('mousedown', onDown); };
  }, []);
  useEffect(() => { document.body.style.overflow = panel ? 'hidden' : ''; return () => { document.body.style.overflow = ''; }; }, [panel]);

  const sorts = [['', copy.catalog.sortRel], ['asc', copy.catalog.sortAsc], ['desc', copy.catalog.sortDesc], ['az', copy.catalog.sortAZ]] as const;

  return (
    <div className="catalog wrap">
      <div className="catalog__bar">
        <button type="button" className="icon-btn catalog__tool" aria-label={copy.catalog.filters} aria-expanded={panel} onClick={() => setPanel(true)}>
          <FilterIcon />
          {api.active > 0 && <b className="badge">{api.active}</b>}
        </button>
        <p className="sr-only" aria-live="polite">{list.length} {pl(list.length, 'книга', 'книги', 'книг')}</p>
        <div className="sortmenu" ref={sortRef}>
          <button type="button" className="icon-btn catalog__tool" aria-label={copy.catalog.sort} aria-haspopup="menu" aria-expanded={sortOpen} onClick={() => setSortOpen((v) => !v)}>
            <SortIcon />
          </button>
          {sortOpen && (
            <ul className="sortmenu__list" role="menu">
              {sorts.map(([v, label]) => (
                <li key={v || 'rel'} role="none">
                  <button type="button" role="menuitemradio" aria-checked={f.sort === v} onClick={() => { set('sort', v); setSortOpen(false); }}>
                    <span>{label}</span>
                    {f.sort === v && <CheckIcon size={18} />}
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>

      <div className={`scrim${panel ? ' is-open' : ''}`} onClick={() => setPanel(false)} aria-hidden="true" />
      <aside className={`catalog__side${panel ? ' is-open' : ''}`} aria-label={copy.catalog.filters} aria-hidden={!panel}>
        <div className="catalog__side-head">
          <h2>{copy.catalog.filters}</h2>
          <button type="button" className="icon-btn" onClick={() => setPanel(false)} aria-label={copy.nav.close}><CloseIcon /></button>
        </div>
        <Filters api={api} fixed={fixed} onDone={() => setPanel(false)} />
        <button type="button" className="btn btn--primary catalog__apply" onClick={() => setPanel(false)}>{copy.catalog.show} {list.length}</button>
      </aside>

      <section className="catalog__main">
        {list.length ? (
          <div className="grid">{list.map((b) => <BookCard key={b.id} book={b} />)}</div>
        ) : (
          <Empty title={copy.catalog.emptyTitle} text={copy.catalog.emptyText}>
            <button type="button" className="btn btn--primary" onClick={api.reset}>{copy.catalog.reset}</button>
          </Empty>
        )}
      </section>
    </div>
  );
}

export default function Catalog() {
  useTitle(copy.catalog.title);
  return (
    <>
      <section className="pagehead wrap">
        <h1>{copy.catalog.title}</h1>
      </section>
      <CatalogView />
    </>
  );
}

export function CollectionPage() {
  const { id = '' } = useParams();
  const col = byId(id);
  useTitle(col?.title ?? copy.notFound.title);
  if (!col) {
    return <div className="wrap"><Empty title={copy.notFound.title} text={copy.notFound.text}><Link to="/" className="btn btn--primary">{copy.notFound.cta}</Link></Empty></div>;
  }
  const title = col.title;
  const a = col.id !== 'tolkien' ? art[col.art] : null;
  const dark = col.dark;
  return (
    <>
      <section className={`collhead${dark ? ' collhead--dark' : ''}`} style={{ '--paper': col.paper } as React.CSSProperties}>
        <div className="wrap collhead__in">
          <div>
            <p className="crumbs"><Link to="/catalog">{copy.product.back}</Link></p>
            <h1>{title}</h1>
            <Lines className="collhead__lead" lines={col.lines} />
          </div>
          {a && <img className="collhead__art" src={a.sm} alt={a.alt} width={600} height={600} />}
        </div>
      </section>
      <CatalogView fixed={id} />
    </>
  );
}
