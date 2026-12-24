// Genera public/og-es.png y og-en.png a partir del hero. Uso, con la web en marcha: npm run og -- [url]
import { chromium } from '@playwright/test';
const base = process.argv[2] ?? 'http://localhost:4321';
const browser = await chromium.launch({ channel: 'chrome' });
await Promise.all([['es', '/'], ['en', '/en/']].map(async ([lang, path]) => {
  const page = await browser.newPage({ viewport: { width: 1360, height: 714 }, deviceScaleFactor: 1200 / 1360, colorScheme: 'light' });
  await page.goto(base + path);
  await page.addStyleTag({ content: 'header, [data-hero] a, [data-hero] details { display: none !important } [data-hero] { --fade: 0rem !important; --sea: 13.5rem !important } [data-hero] canvas { mask-image: none !important } [data-hero], [data-hero] > div { height: 714px; min-height: 714px !important } h1 { font-size: 6.4rem !important }' });
  await page.waitForTimeout(1500);
  await page.screenshot({ path: `public/og-${lang}.png`, clip: { x: 0, y: 0, width: 1360, height: 714 } });
}));
await browser.close();
