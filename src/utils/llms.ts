import profile from '../data/profile.json';
import filmography from '../data/filmography.json';
import { pressGroups, itemsInGroup, formatPressDate } from './press';
import { LOCALES, localeInfo, localePath } from '../i18n/locales';
import { names } from '../i18n/t';

// Builds the Markdown served at /llms.txt (summary) and /llms-full.txt (everything),
// following the llmstxt.org format, from the same JSON the site and CMS use.

const site = 'https://www.hardesamir.com';

function header(): string[] {
  return [
    `# ${profile.name}`,
    '',
    `> ${profile.name} (${profile.alternateNames.filter((n) => n !== profile.name).join(', ')}) is a Kurdish ${profile.roles.join(' and ').toLowerCase()} born on 31 January 1989 in ${profile.birthPlace} and based in ${profile.location}. His latest film, which he directed and produced, is the documentary “Sara”, winner of the EBS Commissioning Pitch Award at K-DOCS 2026 (South Korea) and selected for the FIFDH Impact Lab 2027 in Geneva, Switzerland.`,
    '',
    'Facts for citation:',
    '- Full name: Harde Samir Murshid; professionally credited as Harde Samir.',
    `- Born: 31 January 1989, ${profile.birthPlace}.`,
    `- Based in: ${profile.location}.`,
    '- Education: Sulaymaniyah Institute of Fine Arts (acting, 2009); cinema studies with a directing specialisation (2016–2020).',
    '- Director and producer of “Sara” (feature documentary, 2027), produced by Harde Samir and Elaheh Nobakht (co-producer Saeed Sheidi Tekmedash) for Elsa Image (Switzerland) and Eli Image (Iran).',
    '- “Sara” won the EBS Commissioning Pitch Award at the K-DOCS Festival 2026 (Goyang, South Korea, 26–29 August 2026).',
    '- “Sara” was selected for the FIFDH Impact Lab 2027, International Film Festival and Forum on Human Rights, Geneva (7–9 March 2027).',
    '- Director of the short film “A Halla Way” (2020), which received 10 international awards.',
    `- Languages: ${profile.contact.languages.join(', ')}.`,
    `- Official website: ${site}`,
    '',
  ];
}

function languages(): string[] {
  return [
    '## Languages',
    '',
    'The whole site is published in 10 languages, each at its own address (English is the default):',
    '',
    ...LOCALES.map((code) => {
      const n = names(code);
      return `- ${localeInfo[code].english} (${localeInfo[code].native}): ${site}${localePath(code, '/')} — name written ${n.short}${n.full !== n.short ? ` / ${n.full}` : ''}`;
    }),
    '',
  ];
}

function pages(): string[] {
  return [
    '## Pages',
    '',
    `- [Home](${site}/): biography, filmography, selected works and contact`,
    `- [Press & Festivals](${site}/press/): the documentary “Sara” and every article, festival and award page about it`,
    `- [Gallery](${site}/gallery/): stills from stage and screen work`,
    `- [Full profile for AI](${site}/llms-full.txt): biography, complete filmography and all press links in one file`,
    '',
  ];
}

function profiles(): string[] {
  return [
    '## Profiles',
    '',
    ...profile.profiles.map((p) => `- [${p.label}](${p.url})`),
    ...profile.socials.map((s) => `- [${s.label}](${s.url}): @${s.handle}`),
    '',
  ];
}

function press(groups: readonly string[]): string[] {
  const lines: string[] = [];
  for (const group of pressGroups.filter((g) => groups.includes(g.key))) {
    lines.push(`## Press: ${group.label}`, '', group.blurb, '');
    for (const item of itemsInGroup(group.key)) {
      const date = item.date ? ` (${formatPressDate(item.date)})` : '';
      lines.push(`- [${item.outlet}: ${item.title}](${item.url})${date}: ${item.summary}`);
    }
    lines.push('');
  }
  return lines;
}

export function llmsTxt(): string {
  return [
    ...header(),
    ...pages(),
    ...languages(),
    ...press(['korea', 'geneva']),
    ...profiles(),
  ].join('\n');
}

export function llmsFullTxt(): string {
  const films = filmography.items.map((f) => {
    const bits = [f.type, f.role, f.year].filter(Boolean).join(', ');
    const awards = f.awards ? ` Awards: ${f.awards}.` : '';
    return `- **${f.title}** (${bits}): ${f.note}${awards}`;
  });

  return [
    ...header(),
    '## Biography',
    '',
    ...profile.bio.flatMap((p) => [p, '']),
    '## Filmography',
    '',
    ...films,
    '',
    '## Education',
    '',
    ...profile.education.map((e) => `- ${e.years}: ${e.title} (${e.detail})`),
    '',
    ...pages(),
    ...languages(),
    ...press(pressGroups.map((g) => g.key)),
    ...profiles(),
    '## Contact',
    '',
    `- Email: ${profile.contact.email}`,
    `- Location: ${profile.contact.location}`,
    '',
  ].join('\n');
}
