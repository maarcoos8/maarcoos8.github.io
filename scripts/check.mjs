// Comprueba tema, menú móvil, movimiento reducido y enlaces del hero
import { chromium } from '@playwright/test';
import assert from 'node:assert/strict';
const url = process.argv[2] ?? 'http://localhost:4321';
const browser = await chromium.launch({ channel: 'chrome' });
const theme = (p) => p.evaluate(() => document.documentElement.dataset.theme);
const ready = (p) => p.waitForFunction(() => document.querySelector('[data-sea]').width > 300);
const pixels = (p) => p.evaluate(() => document.querySelector('[data-sea]').toDataURL());
await Promise.all([
  (async () => {
    const p = await browser.newPage({ colorScheme: 'light' });
    await p.goto(url);
    assert.equal(await theme(p), 'light');
    await p.locator('header [data-theme-toggle]').click();
    assert.equal(await theme(p), 'dark');
    await p.reload();
    assert.equal(await theme(p), 'dark', 'el tema se recuerda');
    await p.locator('header [data-theme-toggle]').click();
    assert.equal(await theme(p), 'light');
    console.log('ok tema');
  })(),
  (async () => {
    const p = await browser.newPage({ viewport: { width: 375, height: 812 } });
    await p.goto(url);
    await p.locator('[popovertarget=menu]').click();
    assert(await p.locator('#menu').isVisible());
    await p.screenshot({ path: '.shots/menu-375.png' });
    await p.locator('#menu a').first().click();
    assert(!(await p.locator('#menu').isVisible()));
    console.log('ok menú');
  })(),
  (async () => {
    const p = await browser.newPage({ reducedMotion: 'reduce', viewport: { width: 1440, height: 900 } });
    await p.goto(url);
    await ready(p);
    await p.waitForTimeout(500);
    const before = await pixels(p);
    await p.mouse.move(1000, 400);
    await p.waitForTimeout(500);
    assert(before === (await pixels(p)), 'quieto con movimiento reducido');
    await p.emulateMedia({ reducedMotion: 'no-preference' });
    await p.mouse.move(1050, 420);
    await p.waitForTimeout(500);
    assert(before !== (await pixels(p)), 'reacciona al puntero');
    console.log('ok movimiento');
  })(),
  (async () => {
    // Ratón moviéndose antes de que cargue el script
    const p = await browser.newPage({ viewport: { width: 1440, height: 900 } });
    await p.mouse.move(900, 300);
    p.goto(url).catch(() => {});
    for (let i = 0; i < 60; i++) { await p.mouse.move(900 + i * 5, 300 + i); await p.waitForTimeout(15); }
    await ready(p);
    await p.waitForTimeout(800);
    const drawn = await p.evaluate(() => {
      const c = document.querySelector('[data-sea]');
      return c.getContext('2d').getImageData(0, 0, c.width, c.height).data.some((v) => v > 0);
    });
    assert(drawn, 'dibuja aunque el ratón llegue antes');
    console.log('ok ratón temprano');
  })(),
  (async () => {
    const p = await browser.newPage({ viewport: { width: 1440, height: 900 } });
    await p.goto(url);
    const thumbs = p.locator('[data-gallery=OrientAI] [data-zoom]');
    const dialog = p.locator('[data-lightbox]');
    await thumbs.first().click();
    await dialog.waitFor();
    await p.waitForTimeout(600);
    const first = await dialog.locator('img').getAttribute('src');
    await p.keyboard.press('ArrowRight');
    await p.waitForTimeout(500);
    assert(first !== (await dialog.locator('img').getAttribute('src')), 'pasa de captura');
    assert(await dialog.locator('[data-next]').isDisabled());
    await p.keyboard.press('Escape');
    await p.waitForTimeout(600);
    assert(!(await dialog.isVisible()), 'Escape cierra el visor');
    console.log('ok visor');
  })(),
  (async () => {
    const p = await browser.newPage();
    await p.goto(url);
    const dead = await p.evaluate(() => ['.progress', '.drift', '.stage-sun', '.wave-drift', '.sunset'].filter((c) => {
      const css = getComputedStyle(document.querySelector(c));
      return css.animationName === 'none' || css.animationTimeline === 'auto';
    }));
    assert.deepEqual(dead, [], 'animaciones de scroll activas');
    console.log('ok animaciones de scroll');
  })(),
  (async () => {
    const p = await browser.newPage({ viewport: { width: 1440, height: 900 } });
    await p.goto(url);
    await p.locator('[data-flow]').scrollIntoViewIfNeeded();
    await p.waitForSelector('[data-flow][data-in]');
    await p.evaluate(() => Promise.all(document.querySelector('.packet').getAnimations().map((a) => a.finished)));
    const gap = await p.evaluate(() => {
      const mid = (e) => { const r = e.getBoundingClientRect(); return r.top + r.height / 2; };
      return Math.abs(mid(document.querySelector('.packet')) - mid([...document.querySelectorAll('[data-flow] .node')].at(-1)));
    });
    assert(gap < 1.5, `el punto se para en el último paso (a ${gap}px)`);
    console.log('ok punto del CRM');
  })(),
  ...[0, 30, 120, 300].map(async (wait) => {
    const p = await browser.newPage({ viewport: { width: 1440, height: 900 } });
    await p.goto(url);
    await p.waitForTimeout(wait);
    await p.evaluate(() => scrollTo({ top: 99999, behavior: 'instant' }));
    await p.waitForTimeout(1200);
    const drawn = await p.evaluate(() => {
      const c = [...document.querySelectorAll('[data-sea]')].at(-1);
      return c.getContext('2d').getImageData(0, 0, c.width, c.height).data.some((v) => v > 0);
    });
    assert(drawn, `mar de Contacto dibujado al saltar tras ${wait} ms`);
    console.log('ok mar de Contacto', wait);
  }),
  ...[{ reducedMotion: 'reduce' }, { javaScriptEnabled: false }].map(async (opts) => {
    const p = await browser.newPage(opts);
    await p.goto(url);
    const hidden = await p.locator('.wave-letter').evaluateAll((l) => l.filter((e) => getComputedStyle(e).opacity !== '1').length);
    assert.equal(hidden, 0, 'todo visible sin animaciones');
    console.log('ok visible con', JSON.stringify(opts));
  }),
  ...[['/', 1440], ['/en/', 375]].map(async ([path, width]) => {
    const p = await browser.newPage({ viewport: { width, height: 812 } });
    await p.goto(url + path);
    for (const zone of ['[data-hero]', 'main > section:last-of-type']) {
      const menu = p.locator(`${zone} [data-menu]`);
      await menu.locator('summary').click();
      const files = await menu.locator('a').evaluateAll((l) => l.map((a) => a.getAttribute('href')));
      assert.deepEqual(files.map((f) => f.slice(-6, -4)).sort(), ['EN', 'ES']);
      for (const f of files) assert.equal((await p.request.get(url + f)).status(), 200);
      // El menú se ve entero, no recortado por la sección
      const seen = await menu.locator('a').evaluateAll((l) => l.every((a) => { const r = a.getBoundingClientRect(); return a.contains(document.elementFromPoint(r.left + 20, r.top + r.height / 2)); }));
      assert(seen, `menú de CV visible en ${zone}`);
      await p.keyboard.press('Escape');
      assert(!(await menu.evaluate((d) => d.open)), 'Escape cierra el menú');
    }
    console.log('ok CV', path);
  }),
]);
await browser.close();
