import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import tailwindcss from '@tailwindcss/vite';

// Dirección pública, para SEO y Open Graph. Vercel y Netlify la dan solos;
// con dominio propio o en GitHub Pages, define SITE_URL (https://tudominio.com).
const { SITE_URL, VERCEL_PROJECT_PRODUCTION_URL, URL: NETLIFY_URL } = process.env;
const site =
  SITE_URL ||
  (VERCEL_PROJECT_PRODUCTION_URL && `https://${VERCEL_PROJECT_PRODUCTION_URL}`) ||
  NETLIFY_URL ||
  'http://localhost:4321';

export default defineConfig({
  site,
  trailingSlash: 'ignore',
  devToolbar: { enabled: false },
  i18n: { defaultLocale: 'es', locales: ['es', 'en'] },
  integrations: [sitemap({ i18n: { defaultLocale: 'es', locales: { es: 'es', en: 'en' } } })],
  vite: { plugins: [tailwindcss()] },
});
