// Comprueba tema, menú móvil, escena 3D, movimiento reducido, visor y CV
import { chromium } from '@playwright/test';
import assert from 'node:assert/strict';
const url = process.argv[2] ?? 'http://localhost:4321';
const browser = await chromium.launch({ channel: 'chrome', args: ['--use-angle=d3d11', '--ignore-gpu-blocklist'] });
const theme = async (p) => { await p.waitForTimeout(1200); return p.evaluate(() => document.documentElement.dataset.theme); };
const ready = (p) => p.waitForSelector('[data-scene][data-ready]', { state: 'attached', timeout: 15000 });
const view = { width: 1440, height: 900 };
const go = (p, sel, offset = 0) => p.evaluate(([q, o]) => scrollTo({ top: document.querySelector(q).getBoundingClientRect().top + scrollY + o, behavior: 'instant' }), [sel, offset]);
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
    // Con movimiento reducido el anillo no gira ni sigue al ratón
    const p = await browser.newPage({ reducedMotion: 'reduce', viewport: view });
    await p.goto(url);
    await ready(p);
    await p.waitForTimeout(1200);
    const clip = { x: 700, y: 400, width: 700, height: 480 };
    const before = await p.screenshot({ clip });
    await p.mouse.move(1000, 600);
    await p.waitForTimeout(500);
    assert(before.equals(await p.screenshot({ clip })), 'quieto con movimiento reducido');
    await p.emulateMedia({ reducedMotion: 'no-preference' });
    await p.mouse.move(1050, 420);
    await p.waitForTimeout(500);
    assert(!before.equals(await p.screenshot({ clip })), 'se mueve sin él');
    console.log('ok movimiento');
  })(),
  (async () => {
    // La estantería: el enlace sigue a su módulo y lleva al proyecto
    const p = await browser.newPage({ viewport: view });
    await p.goto(url);
    await ready(p);
    await go(p, '[data-slot=shelf]', -260);
    await p.waitForTimeout(1500);
    const link = p.locator('[data-pick]').nth(4);
    const spot = await link.boundingBox();
    const thin = spot.width;
    // Ratón directo: hover() desplaza la página si ve moverse el enlace
    await p.mouse.move(spot.x + thin / 2, spot.y + spot.height / 2);
    await p.waitForFunction((w) => document.querySelectorAll('[data-pick]')[4].offsetWidth > w * 2, thin, { timeout: 8000 }); // el módulo señalado se abre
    await p.screenshot({ path: '.shots/hover-shelf.png' });
    await link.click();
    await p.waitForTimeout(1500);
    assert(await p.locator('#eventual').evaluate((e) => { const { top } = e.getBoundingClientRect(); return top > 0 && top < innerHeight; }), 'el clic lleva al proyecto');
    await p.locator('#wikimovies').hover();
    await p.waitForTimeout(200);
    assert(await p.locator('#wikimovies[data-on]').count(), 'la pila sigue al ratón');
    const tech = p.locator('[data-tech][data-text=PostgreSQL]');
    await tech.hover();
    assert.equal(await tech.getAttribute('aria-pressed'), 'true');
    assert.equal(await tech.getAttribute('data-tech'), '1,2');
    await p.waitForTimeout(1300);
    await p.screenshot({ path: '.shots/hover-tech.png' });
    console.log('ok estantería, pila y tecnologías');
  })(),
  (async () => {
    // Sin WebGL se ven las capturas normales y no quedan huecos
    const p = await browser.newPage({ viewport: view });
    await p.addInitScript(() => { const get = HTMLCanvasElement.prototype.getContext; HTMLCanvasElement.prototype.getContext = function (k, ...a) { return k.startsWith('webgl') ? null : get.call(this, k, ...a); }; });
    await p.goto(url);
    assert.equal(await p.locator('.shot img').first().evaluate((i) => getComputedStyle(i).opacity), '1');
    assert(!(await p.locator('[data-slot=shelf]').isVisible()));
    await go(p, '#orientai');
    await p.waitForTimeout(600);
    await p.screenshot({ path: '.shots/nogl.png' });
    console.log('ok sin WebGL');
  })(),
  (async () => {
    const p = await browser.newPage({ viewport: { width: 1440, height: 900 } });
    await p.goto(url);
    await ready(p);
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
    const dead = await p.evaluate(() => ['.progress', '.rule', '.read span', '.portrait'].filter((c) => {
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
  ...[{ reducedMotion: 'reduce' }, { javaScriptEnabled: false }].map(async (opts) => {
    const p = await browser.newPage(opts);
    await p.goto(url);
    const hidden = await p.locator(opts.reducedMotion ? '.grow-type, .read span' : '.grow-type').evaluateAll((l) => l.filter((e) => getComputedStyle(e).opacity !== '1').length);
    assert.equal(hidden, 0, 'todo visible sin animaciones');
    console.log('ok visible con', JSON.stringify(opts));
  }),
  ...[375, 1024, 1440].map(async (width) => {
    // Ningún enlace ni botón queda tapado por otra cosa, y el de Contacto de la portada lleva a su sitio
    const p = await browser.newPage({ viewport: { width, height: 850 }, reducedMotion: 'reduce' });
    await p.goto(url);
    await ready(p);
    const covered = await p.evaluate(async () => {
      const bad = [];
      for (const el of document.querySelectorAll('main a, main button, main summary')) {
        if (!el.checkVisibility() || el.closest('.menu-pop')) continue;
        el.scrollIntoView({ block: 'center', behavior: 'instant' });
        await new Promise(requestAnimationFrame);
        const r = el.getClientRects()[0];
        if ([0.1, 0.5, 0.9].some((f) => !el.contains(document.elementFromPoint(r.left + r.width * f, r.top + r.height / 2)))) bad.push(el.ariaLabel || el.textContent.trim());
      }
      scrollTo({ top: 0, behavior: 'instant' });
      return bad;
    });
    assert.deepEqual(covered, [], `enlaces tapados a ${width} px`);
    await p.locator('[data-hero] a[href="#contacto"]').click();
    await p.waitForTimeout(400);
    assert(await p.locator('#contacto').evaluate((e) => e.getBoundingClientRect().top < innerHeight / 2), 'el botón lleva a Contacto');
    console.log('ok enlaces pulsables', width);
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
