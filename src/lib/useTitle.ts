import { useEffect } from 'react';
import { typographPlain } from './typograph';

const BASE = 'Kolobok';
const HOME = 'Kolobok — познай волшебный мир';

/** Sets the document title (plain text, no non-breaking spaces). */
export function useTitle(title: string) {
  useEffect(() => {
    document.title = title ? typographPlain(`${title} — ${BASE}`, 'ru') : typographPlain(HOME, 'ru');
  }, [title]);
}
