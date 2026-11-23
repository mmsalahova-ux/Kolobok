import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Empty } from '../components/Empty';
import { useCartLines } from './Cart';
import { copy } from '../content/copy';
import { shop } from '../store/shop';
import { rub, pl } from '../lib/tg';
import { useTitle } from '../lib/useTitle';

type Errors = Partial<Record<'name' | 'phone' | 'email' | 'city', string>>;

export default function Checkout() {
  useTitle(copy.checkout.title);
  const nav = useNavigate();
  const { lines, total, count } = useCartLines();
  const [method, setMethod] = useState<'pickup' | 'delivery'>('pickup');
  const [errors, setErrors] = useState<Errors>({});

  if (!lines.length) {
    return <div className="wrap page"><h1>{copy.checkout.title}</h1><Empty title={copy.checkout.empty} text={copy.cart.emptyText}><Link to="/catalog" className="btn btn--primary">{copy.checkout.toCatalog}</Link></Empty></div>;
  }

  // Form values are read once and never stored or sent anywhere.
  const submit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const v = (k: string) => String(fd.get(k) ?? '').trim();
    const next: Errors = {};
    if (v('name').length < 2) next.name = copy.checkout.errName;
    if (v('phone').replace(/\D/g, '').length < 7) next.phone = copy.checkout.errPhone;
    if (v('email') && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v('email'))) next.email = copy.checkout.errEmail;
    if (method === 'delivery' && v('city').length < 2) next.city = copy.checkout.errCity;
    setErrors(next);
    if (Object.keys(next).length) {
      const first = Object.keys(next)[0];
      (e.currentTarget.elements.namedItem(first) as HTMLElement | null)?.focus();
      return;
    }
    shop.clearCart();
    nav('/confirm', { state: { total, count } });
  };

  const err = (k: keyof Errors) => (errors[k] ? <span className="field__err" id={`e-${k}`}>{errors[k]}</span> : null);
  const aria = (k: keyof Errors) => ({ 'aria-invalid': !!errors[k], 'aria-describedby': errors[k] ? `e-${k}` : undefined });

  return (
    <div className="wrap page">
      <h1>{copy.checkout.title}</h1>
      <p className="banner">{copy.checkout.demo}</p>
      <div className="cart">
        <form className="form" onSubmit={submit} noValidate>
          <label className="field"><span>{copy.checkout.name}</span><input name="name" autoComplete="off" {...aria('name')} />{err('name')}</label>
          <label className="field"><span>{copy.checkout.phone}</span><input name="phone" type="tel" autoComplete="off" {...aria('phone')} />{err('phone')}</label>
          <label className="field"><span>{copy.checkout.email}</span><input name="email" type="email" autoComplete="off" {...aria('email')} />{err('email')}</label>
          <fieldset className="field radios">
            <legend>{copy.checkout.method}</legend>
            <label className="check"><input type="radio" name="method" checked={method === 'pickup'} onChange={() => setMethod('pickup')} /><span>{copy.checkout.pickup}</span></label>
            <label className="check"><input type="radio" name="method" checked={method === 'delivery'} onChange={() => setMethod('delivery')} /><span>{copy.checkout.delivery}</span></label>
          </fieldset>
          {method === 'delivery' && <label className="field"><span>{copy.checkout.city}</span><input name="city" autoComplete="off" {...aria('city')} />{err('city')}</label>}
          <button className="btn btn--primary btn--lg" type="submit">{copy.checkout.submit}</button>
        </form>
        <aside className="summary">
          <ul className="summary__list">
            {lines.map(({ book, qty }) => <li key={book.id}><span>{book.title} × {qty}</span><b>{rub(book.price * qty)}</b></li>)}
          </ul>
          <p className="summary__total"><span>{copy.cart.sum}, {count} {pl(count, 'книга', 'книги', 'книг')}</span><b>{rub(total)}</b></p>
        </aside>
      </div>
    </div>
  );
}
