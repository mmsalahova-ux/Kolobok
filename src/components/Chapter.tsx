import { useRef, type CSSProperties, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { art, type Collection } from '../data/collections';
import { booksOf } from '../data/books';
import { BookCard } from './BookCard';
import { ArrowIcon } from './Icons';
import { copy } from '../content/copy';
import { gsap, useGSAP, MOTION_OK } from '../lib/gsap';
import { pl } from '../lib/tg';
import { Lines } from './Lines';

type Props = {
  collection: Collection;
  /** mobile crop of the square illustration: visible width in % and left shift */
  crop?: { w: number; ml: number };
  variant?: 'rise' | 'wipe';
  /** replaces the default text actions + shows no book strip */
  children?: ReactNode;
  strip?: boolean;
  prevPaper?: string;
  headingLevel?: 'h1' | 'h2';
  id?: string;
};

/** One chapter of the home page: the owner's illustration on the right, free paper on the left for the text. */
export function Chapter({ collection, crop = { w: 135, ml: -35 }, variant = 'rise', children, strip = true, prevPaper, headingLevel = 'h2', id }: Props) {
  const root = useRef<HTMLElement>(null);
  const a = art[collection.art];
  const books = booksOf(collection.id).slice(0, 4);
  const total = booksOf(collection.id).length;
  const fade = { top: collection.id === 'pick' ? 22 : collection.id === 'russian' ? 16 : 12, bottom: 8 };
  const Heading = headingLevel;

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MOTION_OK, () => {
        const q = gsap.utils.selector(root);
        const text = q('.chapter__reveal:not(.btn)');
        // buttons only fade: their own CSS transform transition would fight a moving tween
        gsap.from(q('.chapter__reveal.btn'), { opacity: 0, duration: 0.8, delay: 0.3, ease: 'power2.out', scrollTrigger: { trigger: root.current, start: 'top 65%', once: true } });
        if (variant === 'wipe') {
          gsap.from(q('.chapter__title'), { clipPath: 'inset(0 100% 0 0)', duration: 1.1, ease: 'power3.out', scrollTrigger: { trigger: root.current, start: 'top 65%', once: true } });
          gsap.from(q('.chapter__reveal:not(.chapter__title):not(.btn)'), { opacity: 0, y: 18, duration: 0.8, stagger: 0.12, ease: 'power3.out', delay: 0.25, scrollTrigger: { trigger: root.current, start: 'top 65%', once: true } });
        } else {
          gsap.from(text, { opacity: 0, y: 30, duration: 0.9, stagger: 0.12, ease: 'power3.out', scrollTrigger: { trigger: root.current, start: 'top 65%', once: true } });
        }
        if (q('.card').length) gsap.from(q('.card'), { opacity: 0, y: 24, duration: 0.7, stagger: 0.08, ease: 'power3.out', scrollTrigger: { trigger: q('.chapter__strip')[0] ?? root.current, start: 'top 88%', once: true } });
      });
    },
    { scope: root },
  );

  const style = { '--paper': collection.paper, '--paper-prev': prevPaper ?? collection.paper, '--m-w': `${crop.w}%`, '--m-ml': `${crop.ml}%`, '--fade-top': `${fade.top}%`, '--fade-bottom': `${fade.bottom}%` } as CSSProperties;

  return (
    <section ref={root} className={`chapter${strip ? '' : ' chapter--nostrip'}`} style={style} id={id ?? collection.id} aria-labelledby={`${collection.id}-title`}>
      <div className="chapter__stage">
        <div className="chapter__art">
          <img src={a.src} srcSet={`${a.sm} 900w, ${a.src} 1800w`} sizes="(min-width: 820px) 62vw, 135vw" alt={a.alt} width={1500} height={1500} loading="lazy" decoding="async" />
        </div>
        <div className="chapter__text wrap">
          <Heading id={`${collection.id}-title`} className="chapter__title chapter__reveal">{collection.title}</Heading>
          <Lines className="chapter__lead chapter__reveal" lines={collection.lines} />
          {children ?? (
            <Link to={`/collections/${collection.id}`} className="btn btn--primary chapter__reveal">
              {copy.chapter.open}
              <ArrowIcon size={18} />
            </Link>
          )}
        </div>
      </div>
      {strip && (
        <div className="chapter__strip wrap">
          <p className="chapter__count">{total} {pl(total, 'книга', 'книги', 'книг')} {copy.chapter.books}</p>
          <div className="strip">
            {books.map((b) => (
              <BookCard key={b.id} book={b} />
            ))}
          </div>
        </div>
      )}
    </section>
  );
}
