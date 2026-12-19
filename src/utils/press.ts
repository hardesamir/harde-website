import pressData from '../data/press.json';

export type PressItem = (typeof pressData.items)[number];

export const pressGroups = [
  { key: 'korea', label: 'South Korea — K-DOCS 2026', blurb: 'EBS Commissioning Pitch Award, K-DOCS Festival 2026 (Goyang, 26–29 August 2026).' },
  { key: 'geneva', label: 'Geneva — FIFDH 2027', blurb: 'Selected for the Impact Lab of the International Film Festival and Forum on Human Rights, Geneva (7–9 March 2027).' },
  { key: 'profile', label: 'Profiles & listings', blurb: 'Official film databases and the producer’s pages.' },
  { key: 'social', label: 'On social', blurb: 'Announcements from the festivals and the producers.' },
] as const;

export const pressItems: PressItem[] = pressData.items;

export function itemsInGroup(key: string): PressItem[] {
  return pressItems.filter((item) => item.group === key);
}

export const featuredPress: PressItem[] = pressItems.filter((item) => item.featured);

const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

// "2026-10-13" → "13 Oct 2026", "2026-09" → "Sep 2026", "2026" → "2026"
export function formatPressDate(date: string): string {
  if (!date) return '';
  const [y, m, d] = date.split('-');
  if (!m) return y;
  const month = months[Number(m) - 1] ?? '';
  return d ? `${Number(d)} ${month} ${y}` : `${month} ${y}`;
}
