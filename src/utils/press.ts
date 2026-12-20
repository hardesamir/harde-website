import pressData from '../data/press.json';
import { content } from '../i18n/t';
import { localeInfo, type Locale } from '../i18n/locales';

export type PressItem = (typeof pressData.items)[number];

/** English press data (structured data, llms.txt). Pages use pressFor(locale). */
export const pressItems: PressItem[] = pressData.items;
export const pressGroups = content('en').pressGroups;

export function itemsInGroup(key: string, items: PressItem[] = pressItems): PressItem[] {
  return items.filter((item) => item.group === key);
}

export const featuredPress: PressItem[] = pressItems.filter((item) => item.featured);

/** Press groups and items with summaries in this language (headlines stay original). */
export function pressFor(locale: Locale) {
  const { pressGroups: groups, pressItems: items } = content(locale);
  return {
    groups,
    items,
    featured: items.filter((item) => item.featured),
    inGroup: (key: string) => itemsInGroup(key, items),
  };
}

// "2026-10-13" → "13 Oct 2026" (en), "13 oct. 2026" (fr), "2026년 10월 13일" (ko) …
// "2026-09" → month and year, "2026" → the year
export function formatPressDate(date: string, locale: Locale = 'en'): string {
  if (!date) return '';
  const [y, m, d] = date.split('-').map(Number);
  if (!m) return String(y);
  const when = new Date(Date.UTC(y, m - 1, d || 1));
  const opts: Intl.DateTimeFormatOptions = d
    ? { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' }
    : { month: 'short', year: 'numeric', timeZone: 'UTC' };
  try {
    return new Intl.DateTimeFormat(localeInfo[locale].intl, opts).format(when);
  } catch {
    return new Intl.DateTimeFormat('en-GB', opts).format(when);
  }
}
