import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import vercel from '@astrojs/vercel';

// the site's 10 languages (see src/i18n/locales.ts): English at the root, the rest under /<code>/
const locales = { en: 'en', ckb: 'ckb', kmr: 'kmr', ar: 'ar', fa: 'fa', fr: 'fr', es: 'es', de: 'de', it: 'it', ko: 'ko' };

export default defineConfig({
  site: 'https://www.hardesamir.com',
  // the sitemap lists every language version of each page as an alternate
  integrations: [sitemap({ i18n: { defaultLocale: 'en', locales } })],
  // static site + serverless /oauth endpoints for the /admin CMS login
  adapter: vercel(),
});
