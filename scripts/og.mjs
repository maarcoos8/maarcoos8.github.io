// Genera public/og-es.png y og-en.png a partir del hero. Uso, con la web en marcha: npm run og -- [url]
import { chromium } from '@playwright/test';
const base = process.argv[2] ?? 'http://localhost:4321';
const browser = await chromium.launch({ channel: 'chrome', args: ['--use-angle=d3d11', '--ignore-gpu-blocklist'] });
await Promise.all([['es', '/'], ['en', '/en/']].map(async ([lang, path]) => {
  const page = await browser.newPage({ viewport: { width: 1360, height: 714 }, deviceScaleFactor: 1200 / 1360, colorScheme: 'light' });
  await page.goto(base + path);
  await page.addStyleTag({ content: 'header, [data-hero] a, [data-hero] details { display: none !important } [data-hero] { min-height: 714px !important }' });
  await page.waitForSelector('[data-ready]', { state: 'attached' });
  await page.waitForTimeout(2500); // los módulos terminan de entrar
  await page.screenshot({ path: `public/og-${lang}.png`, clip: { x: 0, y: 0, width: 1360, height: 714 } });
}));
await browser.close();
