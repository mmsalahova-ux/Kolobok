import { runTypograph } from '../../vendor/sbol-typograph/typograph-core.mjs';

/**
 * Typography for every piece of site text. All visible and machine-readable copy goes through
 * here (see AGENTS.md, "Typography"). The engine is SBOL Typograph JS, vendored in
 * `vendor/sbol-typograph/`. It is built for Russian, so for English text a few conventions are
 * adapted after it runs (see `toEnglishConventions`).
 */

export type TypographLocale = 'en' | 'ru';

export interface TypographOptions {
  /** Text language. Default `en`. */
  locale?: TypographLocale;
  /** Replace non-breaking spaces with normal ones. For meta tags, structured data and plain-text files. */
  plain?: boolean;
}

const NBSP = ' ';

/** Emphasis markers used in content strings: `Let your {eyes} choose` becomes `<em>eyes</em>`. */
const EM_OPEN = '';
const EM_CLOSE = '';

function toEnglishConventions(text: string): string {
  return (
    text
      // nested „…“ -> ‘…’ (must run before « » are turned into “ ”)
      .replace(/„([^“]*)“/g, '‘$1’')
      .replace(/«/g, '“')
      .replace(/»/g, '”')
      // straight apostrophe inside a word -> typographic apostrophe
      .replace(/(\p{L})'(\p{L})/gu, '$1’$2')
      // spaced hyphen used as a dash -> em dash
      .replace(/(?<=\S) - (?=\S)/g, ' — ')
  );
}

export function typograph(input: string, options: TypographOptions = {}): string {
  const { locale = 'en', plain = false } = options;
  if (!input) return input;

  // The upstream page does the same: input non-breaking spaces are flattened before processing.
  const clean = input.replace(/(&nbsp;|\\u00A0| )/gi, ' ');
  let result = runTypograph(clean) as string;
  if (locale === 'en') result = toEnglishConventions(result);
  return plain ? result.split(NBSP).join(' ') : result;
}

/** Shorthand for text placed in meta tags, JSON-LD, llms.txt and similar plain contexts. */
export function typographPlain(input: string, locale: TypographLocale = 'en'): string {
  return typograph(input, { locale, plain: true });
}

const escapeHtml = (s: string) =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

/**
 * Typographs a string that may contain `{emphasis}` markers and returns safe HTML.
 * Everything outside the markers is escaped, so the result can be used with `set:html`.
 */
export function typographRich(input: string, locale: TypographLocale = 'en'): string {
  const marked = input.replace(/\{/g, EM_OPEN).replace(/\}/g, EM_CLOSE);
  const processed = typograph(marked, { locale });
  return escapeHtml(processed).split(EM_OPEN).join('<em>').split(EM_CLOSE).join('</em>');
}
