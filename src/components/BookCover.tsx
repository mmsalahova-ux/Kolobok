import type { CSSProperties } from 'react';
import type { Book } from '../data/books';
import { byId, collections } from '../data/collections';

/** Public-domain plates (see CREDITS.md), matched to books by id. */
const plates = import.meta.glob('../assets/covers/*.webp', { eager: true, query: '?url', import: 'default' }) as Record<string, string>;
const plateOf = (id: string) => plates[`../assets/covers/${id}.webp`];

/** Font size (in cqw) that keeps the longest word inside the frame. */
function fit(text: string, max: number, widthPerEm: number, room = 70) {
  const longest = Math.max(...text.split(/[\s ]+/).map((w) => w.length), 1);
  const lines = text.length > 34 ? 0.88 : 1;
  return Math.min(max * lines, room / (widthPerEm * longest));
}

/**
 * Placeholder cover. Real covers do not exist yet, so this is a flat cloth-bound book
 * in the colours of the collection. It is not an official cover.
 */
export function BookCover({ book, index }: { book: Book; index?: number }) {
  const col = byId(book.collection) ?? collections.find((c) => c.id === 'world')!;
  const vol = index ?? Number(book.id.split('-').pop() ?? 1) - 1;
  const pal = col.covers[vol % col.covers.length];
  // The series is already told by the colour: keep the cover title short enough to read.
  const stripped = book.title.replace(/^Гарри[\s ]+Поттер[\s ]+и[\s ]+/, '').replace(/^Властелин[\s ]+колец\.[\s ]+/, '');
  const short = stripped.charAt(0).toUpperCase() + stripped.slice(1);
  const style = {
    '--c-bg': pal.bg,
    '--c-ink': pal.ink,
    '--c-gold': pal.gold,
    '--t-full': `${fit(book.title, 10.5, 0.56).toFixed(2)}cqw`,
    '--t-short': `${fit(short, 10.5, 0.56).toFixed(2)}cqw`,
    '--t-author': `${fit(book.author, 6.4, 0.72).toFixed(2)}cqw`,
  } as CSSProperties;
  const plate = plateOf(book.id);
  return (
    <div className={`cover${plate ? ' cover--art' : ''}`} style={style} role="img" aria-label={`Условная обложка: ${book.title}`}>
      <div className="cover__frame">
        {plate && <img className="cover__plate" src={plate} alt="" loading="lazy" decoding="async" />}
        <svg className="cover__star" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.5l1.9 6.1 6.1 1.9-6.1 1.9L12 18.5l-1.9-6.1L4 10.5l6.1-1.9L12 2.5Z" fill="currentColor" /></svg>
        <span className="cover__title cover__title--full">{book.title}</span>
        <span className="cover__title cover__title--short">{short}</span>
        <span className="cover__rule" />
        <span className="cover__author">{book.author}</span>
      </div>
    </div>
  );
}
