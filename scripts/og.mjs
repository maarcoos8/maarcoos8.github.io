// Genera public/anillo-es.png y anillo-en.png, la imagen que sale al compartir el enlace.
// Nombre y anillo caben en el cuadrado central: WhatsApp la enseña entera en grande y recorta ese cuadrado en pequeño.
// Uso, con la web en marcha: npm run og -- [url]
import { chromium } from '@playwright/test';
import { copyFileSync } from 'node:fs';
const base = process.argv[2] ?? 'http://localhost:4321';
const browser = await chromium.launch({ channel: 'chrome', args: ['--use-angle=d3d11', '--ignore-gpu-blocklist'] });
await Promise.all([['es', '/'], ['en', '/en/']].map(async ([lang, path]) => {
  const page = await browser.newPage({ viewport: { width: 1200, height: 630 }, colorScheme: 'light' });
  await page.goto(base + path);
  await page.addStyleTag({ content: `
    header, [data-hero] > div:not([data-slot]) { visibility: hidden !important }
    main > section:not([data-hero]) { margin-top: 1500px }
    h1 { position: fixed !important; left: 300px; top: 46px; width: 600px; font-size: 87px !important }
    h1 span { margin: 0 !important }
    [data-slot=ring] { position: fixed !important; inset: 174px auto auto 302px !important; width: 568px !important; height: 460px !important }` });
  await page.waitForSelector('[data-ready]', { state: 'attached' });
  await page.evaluate(() => dispatchEvent(new Event('resize')));
  await page.waitForTimeout(2500); // los módulos terminan de entrar
  await page.screenshot({ path: `public/anillo-${lang}.png` });
  copyFileSync(`public/anillo-${lang}.png`, `public/og-${lang}.png`); // nombre antiguo: hay enlaces compartidos que aún lo piden
}));
await browser.close();
