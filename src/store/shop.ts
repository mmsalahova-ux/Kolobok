import { useSyncExternalStore } from 'react';
import { tp } from '../lib/tg';

/** Cart and favourites live only in this browser (localStorage). No personal data is stored. */
type Line = { id: string; qty: number };
type State = { cart: Line[]; fav: string[]; toast: string | null; toastKey: number };

const KEY = 'kolobok.shop.v1';
const load = (): Pick<State, 'cart' | 'fav'> => {
  try {
    const raw = JSON.parse(localStorage.getItem(KEY) || '{}');
    return { cart: Array.isArray(raw.cart) ? raw.cart : [], fav: Array.isArray(raw.fav) ? raw.fav : [] };
  } catch {
    return { cart: [], fav: [] };
  }
};

let state: State = { ...load(), toast: null, toastKey: 0 };
const listeners = new Set<() => void>();
let toastTimer: number | undefined;

function set(patch: Partial<State>, persist = true) {
  state = { ...state, ...patch };
  if (persist) {
    try {
      localStorage.setItem(KEY, JSON.stringify({ cart: state.cart, fav: state.fav }));
    } catch {
      /* private mode: keep working in memory */
    }
  }
  listeners.forEach((l) => l());
}

function say(message: string) {
  window.clearTimeout(toastTimer);
  set({ toast: tp(message), toastKey: state.toastKey + 1 }, false);
  toastTimer = window.setTimeout(() => set({ toast: null }, false), 2600);
}

export const shop = {
  addToCart(id: string, qty = 1, title?: string) {
    const found = state.cart.find((l) => l.id === id);
    const cart = found ? state.cart.map((l) => (l.id === id ? { ...l, qty: Math.min(99, l.qty + qty) } : l)) : [...state.cart, { id, qty }];
    set({ cart });
    if (title) say(`В корзине: ${title}`);
  },
  setQty(id: string, qty: number) {
    if (qty <= 0) return this.remove(id);
    set({ cart: state.cart.map((l) => (l.id === id ? { ...l, qty: Math.min(99, qty) } : l)) });
  },
  remove(id: string) {
    set({ cart: state.cart.filter((l) => l.id !== id) });
  },
  clearCart() {
    set({ cart: [] });
  },
  toggleFav(id: string, title?: string) {
    const has = state.fav.includes(id);
    set({ fav: has ? state.fav.filter((f) => f !== id) : [...state.fav, id] });
    if (title) say(has ? `Убрано из избранного: ${title}` : `В избранном: ${title}`);
  },
};

function subscribe(cb: () => void) {
  listeners.add(cb);
  return () => listeners.delete(cb);
}

export function useShop<T>(select: (s: State) => T): T {
  return useSyncExternalStore(subscribe, () => select(state), () => select(state));
}
