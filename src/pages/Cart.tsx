import { Link } from 'react-router-dom';
import { BookCover } from '../components/BookCover';
import { Empty } from '../components/Empty';
import { PlusIcon, MinusIcon, TrashIcon, ArrowIcon } from '../components/Icons';
import { bookById } from '../data/books';
import { copy } from '../content/copy';
import { shop, useShop } from '../store/shop';
import { rub, pl } from '../lib/tg';
import { useTitle } from '../lib/useTitle';

export function useCartLines() {
  const cart = useShop((s) => s.cart);
  const lines = cart.flatMap((l) => {
    const book = bookById(l.id);
    return book ? [{ book, qty: l.qty }] : [];
  });
  const total = lines.reduce((s, l) => s + l.book.price * l.qty, 0);
  const count = lines.reduce((s, l) => s + l.qty, 0);
  return { lines, total, count };
}

export default function Cart() {
  useTitle(copy.cart.title);
  const { lines, total, count } = useCartLines();
  return (
    <div className="wrap page">
      <h1>{copy.cart.title}</h1>
      {lines.length === 0 ? (
        <Empty title={copy.cart.emptyTitle} text={copy.cart.emptyText}>
          <Link to="/catalog" className="btn btn--primary">{copy.checkout.toCatalog}</Link>
        </Empty>
      ) : (
        <div className="cart">
          <ul className="cart__list">
            {lines.map(({ book, qty }) => (
              <li key={book.id} className="line">
                <Link to={`/book/${book.id}`} className="line__cover" aria-label={book.title}><BookCover book={book} /></Link>
                <div className="line__info">
                  <h2><Link to={`/book/${book.id}`}>{book.title}</Link></h2>
                  <p>{book.author}</p>
                  <p className="line__unit">{rub(book.price)}</p>
                </div>
                <div className="qty" role="group" aria-label={copy.product.qty}>
                  <button type="button" onClick={() => shop.setQty(book.id, qty - 1)} aria-label={`${copy.cart.less}: ${book.title}`}><MinusIcon width={18} height={18} /></button>
                  <output>{qty}</output>
                  <button type="button" onClick={() => shop.setQty(book.id, qty + 1)} aria-label={`${copy.cart.more}: ${book.title}`}><PlusIcon width={18} height={18} /></button>
                </div>
                <p className="line__sum">{rub(book.price * qty)}</p>
                <button type="button" className="icon-btn" onClick={() => shop.remove(book.id)} aria-label={`${copy.cart.remove}: ${book.title}`}><TrashIcon /></button>
              </li>
            ))}
          </ul>
          <aside className="summary">
            <p className="summary__row"><span>{count} {pl(count, 'книга', 'книги', 'книг')}</span></p>
            <p className="summary__total"><span>{copy.cart.sum}</span><b>{rub(total)}</b></p>
            <Link to="/checkout" className="btn btn--primary btn--lg">{copy.cart.checkout} <ArrowIcon width={20} height={20} /></Link>
          </aside>
        </div>
      )}
    </div>
  );
}
