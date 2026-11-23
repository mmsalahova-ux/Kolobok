import { typograph } from './typograph';

/** Runs every string of a content object through SBOL Typograph (Russian). */
export function tg<T>(value: T): T {
  if (typeof value === 'string') return typograph(value, { locale: 'ru' }) as unknown as T;
  if (Array.isArray(value)) return value.map(tg) as unknown as T;
  if (value && typeof value === 'object') {
    const out: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(value)) out[k] = tg(v);
    return out as T;
  }
  return value;
}

/** Shorthand for a single dynamic string. */
export const tp = (s: string) => typograph(s, { locale: 'ru' });

/** Russian plural: pl(5, 'книга', 'книги', 'книг') */
export function pl(n: number, one: string, few: string, many: string) {
  const a = Math.abs(n) % 100;
  const b = a % 10;
  if (a > 10 && a < 20) return many;
  if (b > 1 && b < 5) return few;
  if (b === 1) return one;
  return many;
}

export const rub = (n: number) => `${n.toLocaleString('ru-RU')} ₽`;
