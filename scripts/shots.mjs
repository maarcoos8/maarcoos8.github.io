// Capturas en paralelo. Uso: npm run shots -- [nombre] [url] [--full] [--hover]
import { chromium } from '@playwright/test';
import { mkdirSync } from 'node:fs';
const args = process.argv.slice(2);
const [name = 'home', base = 'http://localhost:4321'] = args.filter((a) => !a.startsWith('--'));
const fullPage = args.includes('--full');
mkdirSync('.shots', { recursive: true });
const browser = await chromium.launch({ channel: 'chrome' });
const jobs = [];
for (const [w, h] of [[375, 812], [768, 1024], [1440, 900]])
  for (const theme of ['light', 'dark'])
    for (const lang of ['es', 'en']) jobs.push({ w, h, theme, lang });
const worker = async () => {
  for (let job; (job = jobs.shift()); ) {
    const { w, h, theme, lang } = job;
    const page = await browser.newPage({ viewport: { width: w, height: h }, colorScheme: theme });
    const id = `${name}-${lang}-${theme}-${w}`;
    page.on('console', (m) => ['error', 'warning'].includes(m.type()) && console.log(id, 'consola:', m.text()));
    page.on('pageerror', (e) => console.log(id, 'error:', e.message));
    await page.goto(base + (lang === 'en' ? '/en/' : '/'), { waitUntil: 'load' });
    if (args.includes('--hover')) await page.mouse.move(w * 0.4, h * 0.82);
    if (fullPage) // carga las imágenes diferidas
      await page.evaluate(async () => {
        document.querySelectorAll('img').forEach((i) => (i.loading = 'eager'));
        await Promise.all([...document.images].filter((i) => i.src).map((i) => i.decode().catch(() => {})));
        document.querySelectorAll('[data-in-view]').forEach((e) => e.setAttribute('data-in', ''));
      });
    await page.waitForTimeout(fullPage ? 2600 : 1200);
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
    if (overflow > 0) console.log(id, 'desborda', overflow, 'px');
    await page.screenshot({ path: `.shots/${id}.png`, fullPage });
    await page.close();
  }
};
await Promise.all(Array.from({ length: 4 }, worker));
await browser.close();
