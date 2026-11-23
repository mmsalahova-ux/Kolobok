import { useRef } from 'react';
import { Link } from 'react-router-dom';
import { Hero } from '../components/Hero';
import { Chapter } from '../components/Chapter';
import { RingChapter } from '../components/RingChapter';
import { ArrowIcon } from '../components/Icons';
import { art, byId, collections, MENU_IDS, type Collection } from '../data/collections';
import { booksOf } from '../data/books';
import { Lines } from '../components/Lines';
import { copy } from '../content/copy';
import { gsap, useGSAP, MOTION_OK } from '../lib/gsap';
import { pl } from '../lib/tg';
import { useTitle } from '../lib/useTitle';

const pickCollection: Collection = { id: 'pick', title: copy.pick.title, lines: copy.pick.lines, art: 'rabbit', paper: '#F6E3DC', covers: [] };


function Pick() {
  return (
    <Chapter collection={pickCollection} strip={false} crop={{ w: 130, ml: -30 }} id="pick" prevPaper="#F6E3DC">
      <ul className="pick chapter__reveal">
        {MENU_IDS.map((id) => {
          const c = byId(id)!;
          const n = booksOf(id).length;
          return (
            <li key={id}>
              <Link to={`/collections/${id}`}>
                <span>{c.title}</span>
              </Link>
            </li>
          );
        })}
      </ul>
      <Link to="/catalog" className="link-arrow chapter__reveal">{copy.pick.all}</Link>
    </Chapter>
  );
}

function WorldBand() {
  const countries = ['Россия', 'Дания', 'Германия', 'Франция', 'Кавказ', 'Япония', 'Ближний Восток'];
  return (
    <section className="worldband" aria-labelledby="world-title">
      <div className="wrap worldband__in">
        <h2 id="world-title" className="worldband__title">{copy.world.title}</h2>
        <Lines className="worldband__lead" lines={copy.world.lines} />
        <ul className="chips">
          {countries.map((c) => (
            <li key={c}><Link to={`/catalog?country=${encodeURIComponent(c)}`} className="chip">{c}</Link></li>
          ))}
          <li><Link to="/collections/world" className="link-arrow">{copy.hero.more}</Link></li>
        </ul>
      </div>
    </section>
  );
}

function Finale() {
  const root = useRef<HTMLElement>(null);
  const a = art.frog;
  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MOTION_OK, () => {
        const q = gsap.utils.selector(root);
        gsap.from(q('.finale__art img'), { opacity: 0, scale: 0.94, duration: 1.4, ease: 'power3.out', scrollTrigger: { trigger: root.current, start: 'top 65%', once: true } });
        gsap.from(q('.chapter__reveal.btn'), { opacity: 0, duration: 0.8, delay: 0.3, scrollTrigger: { trigger: root.current, start: 'top 65%', once: true } });
        gsap.from(q('.chapter__reveal:not(.btn)'), { opacity: 0, y: 26, duration: 0.9, stagger: 0.12, ease: 'power3.out', scrollTrigger: { trigger: root.current, start: 'top 65%', once: true } });
      });
    },
    { scope: root },
  );
  return (
    <section ref={root} className="finale" aria-labelledby="finale-title">
      <div className="wrap finale__in">
        <div className="finale__text">
          <h2 id="finale-title" className="chapter__title chapter__reveal">{copy.finale.title}</h2>
          <Lines className="chapter__lead chapter__reveal" lines={copy.finale.lines} />
          <Link to="/catalog" className="btn btn--primary btn--lg chapter__reveal">
            {copy.finale.cta}
            <ArrowIcon width={20} height={20} />
          </Link>
        </div>
        <div className="finale__art">
          <img src={a.src} srcSet={`${a.sm} 900w, ${a.src} 1800w`} sizes="(min-width: 820px) 46vw, 92vw" alt={a.alt} width={2000} height={2000} loading="lazy" decoding="async" />
        </div>
      </div>
    </section>
  );
}

export default function Home() {
  useTitle('');
  const get = (id: string) => collections.find((c) => c.id === id)!;
  return (
    <>
      <Hero />
      <Pick />
      <Chapter collection={get('potter')} prevPaper="#F6E3DC" crop={{ w: 135, ml: -35 }} />
      <Chapter collection={get('narnia')} prevPaper="#F6E3DC" variant="wipe" crop={{ w: 120, ml: -20 }} />
      <RingChapter />
      <WorldBand />
      <Chapter collection={get('andersen')} strip={false} crop={{ w: 130, ml: -30 }} />
      <Chapter collection={get('russian')} strip={false} variant="wipe" crop={{ w: 125, ml: -25 }} />
      <Chapter collection={get('nutcracker')} strip={false} crop={{ w: 130, ml: -30 }} />
      <Finale />
    </>
  );
}
