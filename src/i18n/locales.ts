/*
 * The site's languages. English is the default and lives at the root (/, /press/, /gallery/);
 * every other language lives under its code (/ckb/, /ar/press/, …).
 * To add a language: add it here, add src/i18n/locales/<code>.json, and add it to the
 * Translations collection in public/admin/config.yml.
 */

export const LOCALES = ['en', 'ckb', 'kmr', 'ar', 'fa', 'fr', 'es', 'de', 'it', 'ko'] as const;
export type Locale = (typeof LOCALES)[number];
export const DEFAULT_LOCALE: Locale = 'en';

interface LocaleInfo {
  /** name of the language in that language, shown in the switcher */
  native: string;
  /** English name, for llms.txt and tooling */
  english: string;
  dir: 'ltr' | 'rtl';
  /** BCP 47 tag for Intl date formatting (Latin digits, Gregorian calendar everywhere) */
  intl: string;
  /** Open Graph locale */
  og: string;
  /** browser language prefixes that should be offered this version */
  matches: string[];
}

export const localeInfo: Record<Locale, LocaleInfo> = {
  en: { native: 'English', english: 'English', dir: 'ltr', intl: 'en-GB', og: 'en_US', matches: ['en'] },
  ckb: { native: 'کوردی (سۆرانی)', english: 'Kurdish (Sorani)', dir: 'rtl', intl: 'ckb-u-nu-latn', og: 'ckb_IQ', matches: ['ckb', 'ku-iq', 'ku-arab'] },
  kmr: { native: 'Kurdî (Kurmancî)', english: 'Kurdish (Kurmanji)', dir: 'ltr', intl: 'ku', og: 'ku_TR', matches: ['kmr', 'ku'] },
  ar: { native: 'العربية', english: 'Arabic', dir: 'rtl', intl: 'ar-u-nu-latn-ca-gregory', og: 'ar_AR', matches: ['ar'] },
  fa: { native: 'فارسی', english: 'Persian', dir: 'rtl', intl: 'fa-u-nu-latn-ca-gregory', og: 'fa_IR', matches: ['fa', 'prs'] },
  fr: { native: 'Français', english: 'French', dir: 'ltr', intl: 'fr', og: 'fr_FR', matches: ['fr'] },
  es: { native: 'Español', english: 'Spanish', dir: 'ltr', intl: 'es', og: 'es_ES', matches: ['es'] },
  de: { native: 'Deutsch', english: 'German', dir: 'ltr', intl: 'de', og: 'de_DE', matches: ['de', 'gsw'] },
  it: { native: 'Italiano', english: 'Italian', dir: 'ltr', intl: 'it', og: 'it_IT', matches: ['it'] },
  ko: { native: '한국어', english: 'Korean', dir: 'ltr', intl: 'ko', og: 'ko_KR', matches: ['ko'] },
};

export const isLocale = (value: string | undefined): value is Locale =>
  !!value && (LOCALES as readonly string[]).includes(value);

/** The language of a page, from its URL: /ar/press/ → 'ar', /press/ → 'en'. */
export function localeFromPath(pathname: string): Locale {
  const first = pathname.split('/')[1];
  return isLocale(first) ? first : DEFAULT_LOCALE;
}

/** The same path with the language prefix removed: /ar/press/ → /press/. */
export function stripLocale(pathname: string): string {
  const locale = localeFromPath(pathname);
  if (locale === DEFAULT_LOCALE) return pathname;
  const rest = pathname.slice(locale.length + 1);
  return rest.startsWith('/') ? rest : `/${rest}`;
}

/** A site path in a language: ('ar', '/press/') → '/ar/press/', ('ar', '/#works') → '/ar/#works'. */
export function localePath(locale: Locale, path: string): string {
  const clean = path.startsWith('/') ? path : `/${path}`;
  return locale === DEFAULT_LOCALE ? clean : `/${locale}${clean}`;
}

/** Every language version of a page, for hreflang links and the switcher. */
export function alternates(pathname: string) {
  const base = stripLocale(pathname);
  return LOCALES.map((code) => ({ code, href: localePath(code, base), ...localeInfo[code] }));
}

/** Language codes and paths for getStaticPaths in src/pages/[lang]/… */
export const translatedLocales = LOCALES.filter((l) => l !== DEFAULT_LOCALE);
export const langPaths = () => translatedLocales.map((lang) => ({ params: { lang } }));
