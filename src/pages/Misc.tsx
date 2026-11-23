import { Link, useLocation } from 'react-router-dom';
import { BookCard } from '../components/BookCard';
import { Empty } from '../components/Empty';
import { allBooks } from '../data/books';
import { copy } from '../content/copy';
import { useShop } from '../store/shop';
import { rub, tp } from '../lib/tg';
import { useTitle } from '../lib/useTitle';
import { mascotUrl } from '../components/Logo';

export function Favorites() {
  useTitle(copy.fav.title);
  const fav = useShop((s) => s.fav);
  const list = allBooks.filter((b) => fav.includes(b.id));
  return (
    <div className="wrap page">
      <h1>{copy.fav.title}</h1>
      {list.length ? (
        <div className="grid">{list.map((b) => <BookCard key={b.id} book={b} />)}</div>
      ) : (
        <Empty title={copy.fav.emptyTitle} text={copy.fav.emptyText}>
          <Link to="/catalog" className="btn btn--primary">{copy.checkout.toCatalog}</Link>
        </Empty>
      )}
    </div>
  );
}

import { TELEGRAM_URL } from '../content/copy';
import { Lines } from '../components/Lines';
import { TelegramIcon } from '../components/Icons';

export function About() {
  useTitle(copy.about.title);
  return (
    <div className="wrap page page--narrow">
      <h1>{copy.about.title}</h1>
      <Lines className="lead" lines={copy.about.lines} />
      <a className="social" href={TELEGRAM_URL} target="_blank" rel="noopener noreferrer" aria-label={copy.about.telegram}>
        <TelegramIcon />
      </a>
    </div>
  );
}

export function Confirm() {
  useTitle(copy.confirm.title);
  const { state } = useLocation() as { state: { total?: number; count?: number } | null };
  return (
    <div className="wrap page page--narrow confirm">
      <img src={mascotUrl} alt="" width={120} height={125} />
      <h1>{copy.confirm.title}</h1>
      <p className="lead">{copy.confirm.text}</p>
      {state?.total ? <p className="note">{tp(`Условная сумма: ${rub(state.total)}.`)}</p> : null}
      <Link to="/catalog" className="btn btn--primary">{copy.confirm.back}</Link>
    </div>
  );
}

export function NotFound() {
  useTitle(copy.notFound.title);
  return (
    <div className="wrap page notfound">
      <div className="notfound__roll" aria-hidden="true"><img src={mascotUrl} alt="" width={140} height={145} /></div>
      <h1>{copy.notFound.title}</h1>
      <p className="lead">{copy.notFound.text}</p>
      <Link to="/" className="btn btn--primary">{copy.notFound.cta}</Link>
    </div>
  );
}
