import { Link } from 'react-router-dom';
import type { Book } from '../data/books';
import { BookCover } from './BookCover';
import { HeartIcon } from './Icons';
import { shop, useShop } from '../store/shop';
import { copy } from '../content/copy';
import { rub } from '../lib/tg';

export function BookCard({ book, dark = false }: { book: Book; dark?: boolean }) {
  const faved = useShop((s) => s.fav.includes(book.id));
  const inCart = useShop((s) => s.cart.some((l) => l.id === book.id));
  return (
    <article className={`card${dark ? ' card--dark' : ''}`}>
      <Link to={`/book/${book.id}`} className="card__cover" aria-label={`${book.title}, ${book.author}`}>
        <BookCover book={book} />
      </Link>
      <div className="card__body">
        <h3 className="card__title"><Link to={`/book/${book.id}`}>{book.title}</Link></h3>
        <p className="card__author">{book.author}</p>
        <div className="card__buy">
          <span className="card__price">{rub(book.price)}</span>
          {book.inStock ? (
            <button type="button" className={`btn btn--add${inCart ? ' is-in' : ''}`} onClick={() => shop.addToCart(book.id, 1, book.title)} aria-label={`${inCart ? copy.card.inCart : copy.card.add}: ${book.title}`}>
              {inCart ? copy.card.inCart : copy.card.add}
            </button>
          ) : (
            <span className="card__out">{copy.card.out}</span>
          )}
          <button
            type="button"
            className={`card__fav${faved ? ' is-on' : ''}`}
            aria-pressed={faved}
            aria-label={`${faved ? copy.card.unfav : copy.card.fav}: ${book.title}`}
            onClick={() => shop.toggleFav(book.id, book.title)}
          >
            <HeartIcon filled={faved} size={20} />
          </button>
        </div>
      </div>
    </article>
  );
}
