import { useRef } from 'react';
import { Link } from 'react-router-dom';
import ring from '../assets/img/ring-cut.webp';
import ringSm from '../assets/img/ring-cut-sm.webp';
import letters from '../assets/img/ring-letters.webp';
import { byId } from '../data/collections';
import { booksOf } from '../data/books';
import { BookCard } from './BookCard';
import { Lines } from './Lines';
import { ArrowIcon } from './Icons';
import { copy } from '../content/copy';
import { gsap, ScrollTrigger, useGSAP, MOTION_OK } from '../lib/gsap';
import { pl, tp } from '../lib/tg';

const ringAlt = tp('Золотое кольцо с огненной надписью на эльфийском языке парит на чёрном фоне.');

/**
 * The dark chapter: the owner's ring illustration. The ring stands still, only its script
 * ignites and fades. Under reduced motion the script stays softly lit.
 */
export function RingChapter() {
  const root = useRef<HTMLElement>(null);
  const col = byId('tolkien')!;
  const all = booksOf('tolkien');

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MOTION_OK, () => {
        const q = gsap.utils.selector(root);
        // The ring itself stands still. Only the script ignites and fades, like in the film.
        const pulse = gsap.timeline({ repeat: -1, defaults: { ease: 'sine.inOut' } });
        pulse
          .fromTo(q('.ring__letters'), { opacity: 0 }, { opacity: 1, duration: 2.6 }, 0)
          .fromTo(q('.ring__halo'), { opacity: 0.35 }, { opacity: 1, duration: 2.6 }, 0)
          .to({}, { duration: 0.9 })
          .to(q('.ring__letters'), { opacity: 0, duration: 3.2 })
          .to(q('.ring__halo'), { opacity: 0.35, duration: 3.2 }, '<')
          .to({}, { duration: 0.8 });
        ScrollTrigger.create({ trigger: root.current, start: 'top bottom', end: 'bottom top', onToggle: (self) => (self.isActive ? pulse.resume() : pulse.pause()) });
        gsap.from(q('.ring__stage'), { opacity: 0, scale: 0.9, duration: 1.6, ease: 'power3.out', scrollTrigger: { trigger: root.current, start: 'top 60%', once: true } });
        gsap.from(q('.chapter__reveal.btn'), { opacity: 0, duration: 0.8, delay: 0.3, scrollTrigger: { trigger: root.current, start: 'top 60%', once: true } });
        gsap.from(q('.chapter__reveal:not(.btn)'), { opacity: 0, y: 26, duration: 0.9, stagger: 0.12, ease: 'power3.out', scrollTrigger: { trigger: root.current, start: 'top 60%', once: true } });
        gsap.from(q('.card'), { opacity: 0, y: 24, duration: 0.7, stagger: 0.08, ease: 'power3.out', scrollTrigger: { trigger: q('.chapter__strip')[0], start: 'top 88%', once: true } });
      });
    },
    { scope: root },
  );

  return (
    <section ref={root} className="chapter chapter--dark ring" id="tolkien" aria-labelledby="tolkien-title" style={{ '--paper': col.paper } as React.CSSProperties}>
      <div className="chapter__stage">
        <div className="ring__scene">
          <div className="ring__halo" aria-hidden="true" />
          <div className="ring__stage">
            <img className="ring__img" src={ring} srcSet={`${ringSm} 560w, ${ring} 1000w`} sizes="(min-width: 820px) 46vw, 80vw" alt={ringAlt} width={1000} height={1000} decoding="async" />
            <img className="ring__letters ring__letters--bloom" src={letters} alt="" aria-hidden="true" width={1000} height={1000} decoding="async" />
            <img className="ring__letters" src={letters} alt="" aria-hidden="true" width={1000} height={1000} decoding="async" />
          </div>
        </div>
        <div className="chapter__text wrap">
          <h2 id="tolkien-title" className="chapter__title chapter__reveal">{col.title}</h2>
          <Lines className="chapter__lead chapter__reveal" lines={col.lines} />
          <Link to="/collections/tolkien" className="btn btn--primary chapter__reveal ring__cta--in">
            {copy.chapter.open}
            <ArrowIcon size={18} />
          </Link>
        </div>
      </div>
      <div className="ring__cta--below wrap">
        <Link to="/collections/tolkien" className="btn btn--primary">
          {copy.chapter.open}
          <ArrowIcon size={18} />
        </Link>
      </div>
      <div className="chapter__strip wrap">
        <p className="chapter__count">{all.length} {pl(all.length, 'книга', 'книги', 'книг')} {copy.chapter.books}</p>
        <div className="strip">
          {all.slice(0, 4).map((b) => (
            <BookCard key={b.id} book={b} dark />
          ))}
        </div>
      </div>
    </section>
  );
}

