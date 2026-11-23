import { Fragment, useRef } from 'react';
import { Link } from 'react-router-dom';
import { art } from '../data/collections';
import { copy } from '../content/copy';
import { ArrowIcon } from './Icons';
import { gsap, useGSAP, MOTION_OK } from '../lib/gsap';

export function Hero() {
  const root = useRef<HTMLElement>(null);
  const a = art.alice;

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MOTION_OK, () => {
        const q = gsap.utils.selector(root);
        const tl = gsap.timeline({ defaults: { ease: 'power3.out' } });
        tl.from(q('.hero__art img'), { opacity: 0, scale: 1.05, duration: 1.6 }, 0)
          .from(q('.hero__word'), { yPercent: 110, duration: 0.95, stagger: 0.07 }, 0.15)
          .from(q('.hero__lead, .hero__actions'), { opacity: 0, y: 18, duration: 0.8, stagger: 0.12 }, 0.7);
      });
    },
    { scope: root },
  );

  const words = copy.hero.title.split(' ');

  return (
    <section ref={root} className="hero chapter" id="top" aria-labelledby="hero-title" style={{ '--paper': '#F6E3DC', '--m-w': '135%', '--m-ml': '-35%' } as React.CSSProperties}>
      <div className="chapter__stage">
        <div className="chapter__art hero__art">
          <img src={a.src} srcSet={`${a.sm} 900w, ${a.src} 1800w`} sizes="(min-width: 820px) 62vw, 135vw" alt={a.alt} width={2000} height={2000} fetchPriority="high" decoding="async" />
        </div>
        <div className="chapter__text hero__text wrap">
          <h1 id="hero-title" className="hero__title">
            {words.map((w, i) => (
              <Fragment key={i}>
                <span className="hero__mask"><span className="hero__word">{w}</span></span>
                {i < words.length - 1 ? ' ' : ''}
              </Fragment>
            ))}
          </h1>
          <p className="hero__lead">{copy.hero.lead}</p>
          <div className="hero__actions hero__actions--in">
            <Link to="/catalog" className="btn btn--primary btn--lg">
              {copy.hero.cta}
              <ArrowIcon width={20} height={20} />
            </Link>
            <Link to="/collections/world" className="link-arrow">{copy.hero.more}</Link>
          </div>
        </div>
      </div>
      <div className="hero__actions hero__actions--below wrap">
        <Link to="/catalog" className="btn btn--primary btn--lg">
          {copy.hero.cta}
          <ArrowIcon width={20} height={20} />
        </Link>
        <Link to="/collections/world" className="link-arrow">{copy.hero.more}</Link>
      </div>
    </section>
  );
}
