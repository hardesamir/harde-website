/*
 * Translation lookup.
 *
 * English text lives where it always has: interface labels in ./locales/en.json, and the
 * editor-managed content in src/data/*.json. Each other language's file
 * (./locales/<code>.json, editable in /admin → Translations) holds the same labels plus
 * translations of that content, matched by stable keys (work and film titles, press URLs).
 * Anything missing or empty falls back to English, so new English content shows up
 * everywhere at once and is translated when someone gets to it.
 */
import type { AstroGlobal } from 'astro';
import en from './locales/en.json';
import profileData from '../data/profile.json';
import homepageData from '../data/homepage.json';
import filmographyData from '../data/filmography.json';
import pressData from '../data/press.json';
import { DEFAULT_LOCALE, localeFromPath, localeInfo, type Locale } from './locales';

type UiKey = keyof typeof en.ui;

interface LocaleFile {
  name?: { short?: string; full?: string };
  ui?: Partial<Record<UiKey, string>>;
  content?: {
    profile?: {
      tagline?: string;
      heroDescription?: string;
      roles?: string[];
      location?: string;
      birthPlace?: string;
      bio?: string[];
      education?: { title?: string; detail?: string }[];
      languages?: string[];
    };
    letterboxes?: string[];
    works?: { key: string; title?: string; year?: string; role?: string; award?: string; text?: string }[];
    filmography?: { key: string; title?: string; type?: string; role?: string; note?: string; awards?: string }[];
    pressGroups?: { key: string; label?: string; blurb?: string }[];
    press?: { url: string; summary?: string }[];
  };
}

const files = import.meta.glob<LocaleFile>('./locales/*.json', { eager: true, import: 'default' });
const fileFor = (locale: Locale): LocaleFile => files[`./locales/${locale}.json`] ?? {};

/** use a translation only when it has real text */
const pick = <T>(value: T | undefined | null, fallback: T): T =>
  value === undefined || value === null || (typeof value === 'string' && value.trim() === '') ? fallback : value;

const byKey = <T extends Record<string, any>>(list: T[] | undefined, key: keyof T) =>
  new Map((list ?? []).map((item) => [item[key] as string, item]));

/** The language of the page being rendered. */
export const getLocale = (astro: Pick<AstroGlobal, 'url'>): Locale => localeFromPath(astro.url.pathname);

export function names(locale: Locale) {
  const n = fileFor(locale).name ?? {};
  return { short: pick(n.short, en.name.short), full: pick(n.full, en.name.full) };
}

/** t('nav_press') → the label in this language; {name}, {full} and {NAME} are filled in for you. */
export function useT(locale: Locale) {
  const ui = fileFor(locale).ui ?? {};
  const n = names(locale);
  const base = { name: n.short, full: n.full, NAME: localeInfo[locale].dir === 'rtl' ? n.short : n.short.toUpperCase() };
  return (key: UiKey, vars: Record<string, string | number> = {}) => {
    const text = pick(ui[key], en.ui[key] ?? key);
    const all: Record<string, string | number> = { ...base, ...vars };
    return text.replace(/\{(\w+)\}/g, (m, k) => (k in all ? String(all[k]) : m));
  };
}

export const pressGroupKeys = ['korea', 'geneva', 'profile', 'social'] as const;

const englishPressGroups: Record<string, { label: string; blurb: string }> = {
  korea: { label: 'South Korea — K-DOCS 2026', blurb: 'EBS Commissioning Pitch Award, K-DOCS Festival 2026 (Goyang, 26–29 August 2026).' },
  geneva: { label: 'Geneva — FIFDH 2027', blurb: 'Selected for the Impact Lab of the International Film Festival and Forum on Human Rights, Geneva (7–9 March 2027).' },
  profile: { label: 'Profiles & listings', blurb: 'Official film databases and the producer’s pages.' },
  social: { label: 'On social', blurb: 'Announcements from the festivals and the producers.' },
};

/** All editor-managed content in this language, falling back to English piece by piece. */
export function content(locale: Locale) {
  const c = locale === DEFAULT_LOCALE ? {} : (fileFor(locale).content ?? {});
  const p = c.profile ?? {};

  const profile = {
    ...profileData,
    name: names(locale).full,
    shortName: names(locale).short,
    tagline: pick(p.tagline, profileData.tagline),
    heroDescription: pick(p.heroDescription, profileData.heroDescription),
    roles: profileData.roles.map((r, i) => pick(p.roles?.[i], r)),
    location: pick(p.location, profileData.location),
    birthPlace: pick(p.birthPlace, profileData.birthPlace),
    bio: profileData.bio.map((para, i) => pick(p.bio?.[i], para)),
    education: profileData.education.map((e, i) => ({
      ...e,
      title: pick(p.education?.[i]?.title, e.title),
      detail: pick(p.education?.[i]?.detail, e.detail),
    })),
    contact: {
      ...profileData.contact,
      location: pick(p.location, profileData.contact.location),
      languages: profileData.contact.languages.map((l, i) => pick(p.languages?.[i], l)),
    },
  };

  const works = byKey(c.works, 'key');
  const homepage = {
    ...homepageData,
    letterboxes: homepageData.letterboxes.map((l, i) => ({ ...l, caption: pick(c.letterboxes?.[i], l.caption) })),
    works: homepageData.works.map((w) => {
      const tr = works.get(w.title) ?? {};
      return {
        ...w,
        title: pick(tr.title, w.title),
        year: pick(tr.year, w.year),
        role: pick(tr.role, w.role),
        award: pick(tr.award, w.award ?? ''),
        text: pick(tr.text, w.text),
      };
    }),
  };

  const films = byKey(c.filmography, 'key');
  const filmography = filmographyData.items.map((f) => {
    const tr = films.get(f.title) ?? {};
    return {
      ...f,
      title: pick(tr.title, f.title),
      type: pick(tr.type, f.type),
      role: pick(tr.role, f.role),
      note: pick(tr.note, f.note),
      awards: pick(tr.awards, f.awards),
    };
  });

  const groups = byKey(c.pressGroups, 'key');
  const pressGroups = pressGroupKeys.map((key) => ({
    key,
    label: pick(groups.get(key)?.label, englishPressGroups[key].label),
    blurb: pick(groups.get(key)?.blurb, englishPressGroups[key].blurb),
  }));

  const summaries = byKey(c.press, 'url');
  const pressItems = pressData.items.map((item) => ({
    ...item,
    summary: pick(summaries.get(item.url)?.summary, item.summary),
  }));

  return { profile, homepage, filmography, pressGroups, pressItems };
}
