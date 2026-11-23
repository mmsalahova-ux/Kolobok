import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { BookCover } from '../components/BookCover';
import { BookCard } from '../components/BookCard';
import { Empty } from '../components/Empty';
import { HeartIcon, PlusIcon, MinusIcon } from '../components/Icons';
import { bookById, booksOf } from '../data/books';
import { byId } from '../data/collections';
import { copy } from '../content/copy';
import { shop, useShop } from '../store/shop';
import { rub } from '../lib/tg';
import { useTitle } from '../lib/useTitle';

export default function Product() {
  const { id = '' } = useParams();
  const book = bookById(id);
  const [qty, setQty] = useState(1);
  const faved = useShop((s) => s.fav.includes(id));
  const inCart = useShop((s) => s.cart.some((l) => l.id === id));
  useTitle(book ? `${book.title}, ${book.author}` : copy.product.notFound);

  if (!book) {
    return <div className="wrap"><Empty title={copy.product.notFound} text={copy.notFound.text}><Link to="/catalog" className="btn btn--primary">{copy.product.back}</Link></Empty></div>;
  }
  const col = byId(book.collection);
  const colTitle = col?.title ?? '';
  const similar = booksOf(book.collection).filter((b) => b.id !== book.id).slice(0, 4);

  return (
    <article className="product wrap">
      <p className="crumbs">
        <Link to="/catalog">{copy.product.back}</Link> / <Link to={`/collections/${book.collection}`}>{colTitle}</Link>
      </p>
      <div className="product__grid">
        <div className="product__gallery">
          <div className="product__cover"><BookCover book={book} /></div>
        </div>
        <div className="product__info">
          <h1>{book.title}</h1>
          <p className="product__author">{book.author}</p>
          <p className="product__price">{rub(book.price)}</p>
          <p className="product__blurb">{book.blurb}</p>
          <div className="product__buy">
            {book.inStock ? (
              <>
                <div className="qty" role="group" aria-label={copy.product.qty}>
                  <button type="button" onClick={() => setQty((q) => Math.max(1, q - 1))} aria-label={copy.cart.less}><MinusIcon width={18} height={18} /></button>
                  <output aria-live="polite">{qty}</output>
                  <button type="button" onClick={() => setQty((q) => Math.min(99, q + 1))} aria-label={copy.cart.more}><PlusIcon width={18} height={18} /></button>
                </div>
                <button type="button" className={`btn btn--add btn--lg${inCart ? ' is-in' : ''}`} onClick={() => shop.addToCart(book.id, qty, book.title)}>
                  {inCart ? copy.card.inCart : copy.card.add}
                </button>
              </>
            ) : (
              <p className="product__out">{copy.card.out}</p>
            )}
            <button type="button" className={`icon-btn icon-btn--bordered${faved ? ' is-on' : ''}`} aria-pressed={faved} aria-label={faved ? copy.card.unfav : copy.card.fav} onClick={() => shop.toggleFav(book.id, book.title)}>
              <HeartIcon filled={faved} />
            </button>
          </div>
          <dl className="facts">
            <div><dt>{copy.product.author}</dt><dd>{book.author}</dd></div>
            <div><dt>{copy.product.collection}</dt><dd><Link to={`/collections/${book.collection}`}>{colTitle}</Link></dd></div>
            <div><dt>{copy.product.country}</dt><dd>{book.tradition}</dd></div>
            <div><dt>{copy.product.genre}</dt><dd>{book.genre}</dd></div>
            <div><dt>{copy.product.age}</dt><dd>{book.age}</dd></div>
            {book.volume && <div><dt>Номер</dt><dd>{book.volume}</dd></div>}
          </dl>
        </div>
      </div>
      {similar.length > 0 && (
        <section className="product__similar" aria-labelledby="sim">
          <h2 id="sim">{copy.product.similar}</h2>
          <div className="grid">{similar.map((b) => <BookCard key={b.id} book={b} />)}</div>
        </section>
      )}
    </article>
  );
}
