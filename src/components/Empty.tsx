import type { ReactNode } from 'react';
import { mascotUrl } from './Logo';

export function Empty({ title, text, children }: { title: string; text: string; children?: ReactNode }) {
  return (
    <div className="empty">
      <img src={mascotUrl} alt="" width={96} height={100} />
      <h2>{title}</h2>
      <p>{text}</p>
      {children}
    </div>
  );
}
