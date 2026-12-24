// Comprueba enlaces internos, anclas, recursos y enlaces externos. Uso: npm run links -- [url]
import { chromium } from '@playwright/test';
const base = process.argv[2] ?? 'http://localhost:4321';
const browser = await chromium.launch({ channel: 'chrome' });
const page = await browser.newPage();
const found = new Set();
let bad = 0;
for (const path of ['/', '/en/', '/404']) {
  await page.goto(base + path);
  const { hrefs, ids, imgs, og } = await page.evaluate(() => ({
    hrefs: [...document.querySelectorAll('a[href]')].map((a) => a.href),
    ids: [...document.querySelectorAll('[id]')].map((e) => e.id),
    imgs: [...document.images].filter((i) => i.src).flatMap((i) => [i.src, ...i.srcset.split(',').map((s) => s.trim().split(' ')[0]).filter(Boolean).map((s) => new URL(s, location.href).href)]),
    og: document.querySelector('meta[property="og:image"]').content,
  }));
  for (const h of [...hrefs, ...imgs, base + new URL(og).pathname]) {
    const u = new URL(h);
    if (u.hash && u.origin + u.pathname === base + path && !ids.includes(u.hash.slice(1))) { bad++; console.log('ancla rota', path, h); }
    if (u.protocol.startsWith('http')) found.add(h.split('#')[0]);
  }
}
await browser.close();
await Promise.all([...found].map(async (u) => {
  const r = await fetch(u, { signal: AbortSignal.timeout(15000) }).catch((e) => ({ status: e.message }));
  if (r.status !== 200) { if (!u.includes('linkedin.com')) bad++; console.log(r.status, u); }
}));
console.log(found.size, 'enlaces revisados,', bad, 'rotos');
process.exitCode = bad ? 1 : 0;
