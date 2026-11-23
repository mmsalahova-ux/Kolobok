import { useEffect, useState } from 'react';
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { Logo } from './Logo';
import { SearchIcon, HeartIcon, BagIcon, MenuIcon, CloseIcon, TelegramIcon } from './Icons';
import { copy, TELEGRAM_URL } from '../content/copy';
import { byId, MENU_IDS } from '../data/collections';
import { useShop } from '../store/shop';
import { ScrollTrigger } from '../lib/gsap';

function Header() {
  const nav = useNavigate();
  const loc = useLocation();
  const [open, setOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [q, setQ] = useState('');
  const [scrolled, setScrolled] = useState(false);
  const favCount = useShop((s) => s.fav.length);
  const cartCount = useShop((s) => s.cart.reduce((n, l) => n + l.qty, 0));

  useEffect(() => { setOpen(false); setSearchOpen(false); }, [loc.pathname, loc.search]);
  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 8);
    on();
    window.addEventListener('scroll', on, { passive: true });
    return () => window.removeEventListener('scroll', on);
  }, []);
  useEffect(() => {
    document.body.style.overflow = open ? 'hidden' : '';
    const esc = (e: KeyboardEvent) => { if (e.key === 'Escape') { setOpen(false); setSearchOpen(false); } };
    window.addEventListener('keydown', esc);
    return () => window.removeEventListener('keydown', esc);
  }, [open]);

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    nav(q.trim() ? `/catalog?q=${encodeURIComponent(q.trim())}` : '/catalog');
    setSearchOpen(false);
  };

  return (
    <>
    <header className={`header${scrolled ? ' is-scrolled' : ''}`}>
      <div className="header__in wrap">
        <Logo />
        <nav className="header__nav" aria-label="Основная">
          <NavLink to="/" end>{copy.nav.home}</NavLink>
          <NavLink to="/catalog">{copy.nav.catalog}</NavLink>
          <NavLink to="/collections/world">{copy.nav.world}</NavLink>
          <NavLink to="/about">{copy.nav.about}</NavLink>
        </nav>
        <div className="header__tools">
          <form className={`search${searchOpen ? ' is-open' : ''}`} role="search" onSubmit={submit}>
            <input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder={copy.nav.search} aria-label={copy.nav.search} tabIndex={searchOpen ? 0 : -1} />
            <button type="button" className="icon-btn" aria-label={copy.nav.search} aria-expanded={searchOpen} onClick={() => (searchOpen && q.trim() ? nav(`/catalog?q=${encodeURIComponent(q.trim())}`) : setSearchOpen((v) => !v))}>
              <SearchIcon />
            </button>
          </form>
          <Link to="/favorites" className="icon-btn" aria-label={`${copy.nav.favorites}${favCount ? `: ${favCount}` : ''}`}>
            <HeartIcon />
            {favCount > 0 && <b className="badge">{favCount}</b>}
          </Link>
          <Link to="/cart" className="icon-btn" aria-label={`${copy.nav.cart}${cartCount ? `: ${cartCount}` : ''}`}>
            <BagIcon />
            {cartCount > 0 && <b key={cartCount} className="badge badge--bump">{cartCount}</b>}
          </Link>
          <button type="button" className="icon-btn header__burger" aria-label={open ? copy.nav.close : copy.nav.menu} aria-expanded={open} onClick={() => setOpen((v) => !v)}>
            {open ? <CloseIcon /> : <MenuIcon />}
          </button>
        </div>
      </div>
    </header>
    <div className={`drawer${open ? ' is-open' : ''}`} hidden={!open}>
      <form className="drawer__search" role="search" onSubmit={submit}>
        <input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder={copy.nav.search} aria-label={copy.nav.search} />
        <button className="btn btn--primary" type="submit">Найти</button>
      </form>
      <nav aria-label="Мобильная">
        <Link to="/">{copy.nav.home}</Link>
        <Link to="/catalog">{copy.nav.catalog}</Link>
        {MENU_IDS.map((id) => byId(id)!).filter((c) => c.id !== 'world').map((c) => (
          <Link key={c.id} to={`/collections/${c.id}`} className="drawer__sub">{c.title}</Link>
        ))}
        <Link to="/collections/world">{copy.nav.world}</Link>
        <Link to="/about">{copy.nav.about}</Link>
      </nav>
    </div>
    </>
  );
}

function Footer() {
  return (
    <footer className="footer">
      <div className="wrap footer__in">
        <div className="footer__brand">
          <Logo light />
          <a className="social social--light" href={TELEGRAM_URL} target="_blank" rel="noopener noreferrer" aria-label={copy.about.telegram}><TelegramIcon /></a>
        </div>
        <nav aria-label="Подборки">
          <h2>{copy.footer.worlds}</h2>
          <ul>
            {MENU_IDS.map((id) => byId(id)!).map((c) => (
              <li key={c.id}><Link to={`/collections/${c.id}`}>{c.title}</Link></li>
            ))}
          </ul>
        </nav>
        <nav aria-label="Информация">
          <h2>{copy.footer.shop}</h2>
          <ul>
            <li><Link to="/catalog">{copy.nav.catalog}</Link></li>
            <li><Link to="/favorites">{copy.nav.favorites}</Link></li>
            <li><Link to="/cart">{copy.nav.cart}</Link></li>
          </ul>
          <h2>{copy.footer.info}</h2>
          <ul>
            <li><Link to="/about">{copy.nav.about}</Link></li>
          </ul>
        </nav>
      </div>
    </footer>
  );
}

function Toast() {
  const toast = useShop((s) => s.toast);
  const key = useShop((s) => s.toastKey);
  return (
    <div className="toast-region" role="status" aria-live="polite">
      {toast && <p key={key} className="toast">{toast}</p>}
    </div>
  );
}

export default function Layout() {
  const { pathname, hash } = useLocation();
  useEffect(() => {
    if (!hash) window.scrollTo(0, 0);
    const t = window.setTimeout(() => ScrollTrigger.refresh(), 300);
    return () => window.clearTimeout(t);
  }, [pathname, hash]);
  return (
    <>
      <a className="skip" href="#main">{copy.nav.skip}</a>
      <Header />
      <main id="main"><Outlet /></main>
      <Footer />
      <Toast />
    </>
  );
}
