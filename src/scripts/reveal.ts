/** Marca con data-in lo que entra en pantalla, señala la sección actual y tiñe el fondo con cada proyecto. */
const seen = new IntersectionObserver(
  (entries) => {
    for (const { isIntersecting, target } of entries) {
      if (!isIntersecting) continue;
      target.setAttribute('data-in', '');
      seen.unobserve(target);
    }
  },
  { threshold: 0.25, rootMargin: '0px 0px -8% 0px' },
);
document.querySelectorAll('[data-in-view]').forEach((el) => seen.observe(el));

// El punto del esquema se para justo en el último paso, mida lo que mida la lista
for (const flow of document.querySelectorAll<HTMLElement>('[data-flow]')) {
  const nodes = flow.querySelectorAll<HTMLElement>('.node');
  const dot = flow.querySelector<HTMLElement>('.packet')!;
  const measure = () => {
    const top = (n: HTMLElement) => (n.parentElement as HTMLElement).offsetTop + n.offsetTop + n.offsetHeight / 2;
    const origin = (dot.parentElement as HTMLElement).offsetTop + dot.offsetHeight / 2;
    dot.style.setProperty('--start', `${top(nodes[0]) - origin}px`);
    dot.style.setProperty('--end', `${top(nodes[nodes.length - 1]) - origin}px`);
  };
  new ResizeObserver(measure).observe(flow);
}

// Menús desplegables: se cierran al pulsar fuera, al elegir o con Escape
const menus = document.querySelectorAll<HTMLDetailsElement>('[data-menu]');
document.addEventListener('click', (e) => {
  const target = e.target as Element;
  menus.forEach((m) => (!m.contains(target) || target.closest('a')) && (m.open = false));
});
document.addEventListener('keydown', (e) => {
  if (e.key !== 'Escape') return;
  menus.forEach((m) => {
    if (!m.open) return;
    m.open = false;
    m.querySelector('summary')!.focus();
  });
});

const links = [...document.querySelectorAll<HTMLAnchorElement>('[data-spy] a')];
const current = new IntersectionObserver(
  (entries) => {
    for (const { isIntersecting, target } of entries) {
      const link = links.find((a) => a.hash === `#${target.id}`);
      if (isIntersecting) link?.setAttribute('aria-current', 'true');
      else link?.removeAttribute('aria-current');
    }
  },
  { rootMargin: '-45% 0px -54% 0px' },
);
document.querySelectorAll('main section[id]').forEach((s) => current.observe(s));

// El fondo toma un poco del color del proyecto que se está leyendo
const tint = new IntersectionObserver(
  (entries) => {
    for (const { isIntersecting, target } of entries) {
      const { style } = document.documentElement;
      const color = (target as HTMLElement).dataset.tint!;
      if (isIntersecting) style.setProperty('--tint', color);
      else if (style.getPropertyValue('--tint') === color) style.removeProperty('--tint');
    }
  },
  { rootMargin: '-50% 0px -49% 0px' },
);
document.querySelectorAll('[data-tint]').forEach((el) => tint.observe(el));

// Las tecnologías engordan cerca del puntero
const techs = document.querySelector<HTMLElement>('[data-techs]');
if (techs && matchMedia('(hover: hover) and (prefers-reduced-motion: no-preference)').matches) {
  const items = [...techs.querySelectorAll<HTMLElement>('.tech')];
  let queued = false;
  techs.addEventListener('pointermove', ({ clientX, clientY }) => {
    if (queued) return;
    queued = true;
    requestAnimationFrame(() => {
      queued = false;
      const near = items.map((el) => {
        const r = el.getBoundingClientRect();
        const dx = Math.max(r.left - clientX, 0, clientX - r.right), dy = Math.max(r.top - clientY, 0, clientY - r.bottom);
        return Math.exp(-(dx * dx + dy * dy) / 9000);
      });
      items.forEach((el, i) => el.style.setProperty('--near', near[i].toFixed(2)));
    });
  });
  techs.addEventListener('pointerleave', () => items.forEach((el) => el.style.setProperty('--near', '0')));
}
