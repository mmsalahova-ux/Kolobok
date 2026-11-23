import type { ComponentProps, SVGProps } from 'react';
import { Search, Menu, X, ArrowRight, Plus, Minus, Trash2, SlidersHorizontal, ArrowUpDown, Send, Check } from 'lucide-react';

/** All icons come from Lucide (https://lucide.dev): one family, one stroke. */
type P = ComponentProps<typeof Search>;
const base = { size: 22, strokeWidth: 1.6, 'aria-hidden': true } as const;

export const SearchIcon = (p: P) => <Search {...base} {...p} />;
type S = { size?: number | string; strokeWidth?: number; width?: number | string; height?: number | string } & Omit<SVGProps<SVGSVGElement>, 'width' | 'height'>;
const svg = ({ size = 22, strokeWidth = 1.6, width, height, ...rest }: S) => ({ width: width ?? size, height: height ?? size, viewBox: '2 2 20 20', fill: 'none', stroke: 'currentColor', strokeWidth: (strokeWidth * 20) / 24, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const, 'aria-hidden': true as const, ...rest });
/** Heart and bag follow the owner's reference (rounded, SF-like). */
export const HeartIcon = ({ filled, ...p }: S & { filled?: boolean }) => (
  <svg {...svg(p)} fill={filled ? 'currentColor' : 'none'}><path d="M12 20.2s-7.7-4.6-7.7-10.4A4.4 4.4 0 0 1 12 7.2a4.4 4.4 0 0 1 7.7 2.6c0 5.800-7.700 10.400-7.700 10.400Z" /></svg>
);
export const BagIcon = (p: S) => (
  <svg {...svg(p)}><path d="M7.600 9h8.800a2.600 2.600 0 0 1 2.600 2.600v5.800a2.600 2.600 0 0 1-2.600 2.600H7.600A2.600 2.600 0 0 1 5 17.400v-5.800A2.600 2.600 0 0 1 7.600 9Z" /><path d="M9 9V7.600a3 3 0 0 1 6 0V9" /></svg>
);
export const MenuIcon = (p: P) => <Menu {...base} {...p} />;
export const CloseIcon = (p: P) => <X {...base} {...p} />;
export const ArrowIcon = (p: P) => <ArrowRight {...base} {...p} />;
export const PlusIcon = (p: P) => <Plus {...base} {...p} />;
export const MinusIcon = (p: P) => <Minus {...base} {...p} />;
export const TrashIcon = (p: P) => <Trash2 {...base} {...p} />;
export const FilterIcon = (p: P) => <SlidersHorizontal {...base} {...p} />;
export const SortIcon = (p: P) => <ArrowUpDown {...base} {...p} />;
export const TelegramIcon = (p: P) => <Send {...base} size={24} {...p} />;
export const CheckIcon = (p: P) => <Check {...base} {...p} />;
