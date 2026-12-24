/**
 * El mar: olas por capas, de la más lejana a la más cercana, con el reflejo del sol o la luna.
 * Se levantan con el puntero. Va en dos planos: el fondo, y las olas cercanas por delante del faro y del barco.
 * El movimiento se calma solo a los pocos segundos y vuelve al mover el ratón, tocar o hacer scroll.
 */
for (const canvas of document.querySelectorAll<HTMLCanvasElement>('[data-sea]')) {
  const ctx = canvas.getContext('2d')!;
  // El plano de delante se añade al final de la sección, así queda por encima de lo que flota
  const front = canvas.cloneNode() as HTMLCanvasElement;
  front.removeAttribute('data-sea');
  const frontCtx = front.getContext('2d')!;
  for (const c of [canvas, front]) c.style.background = 'none';
  const still = matchMedia('(prefers-reduced-motion: reduce)');
  const hero = canvas.closest<HTMLElement>('[data-sea-zone]')!;
  const sun = hero.querySelector<HTMLElement>('[data-sun]')!;
  hero.append(front);
  const CALM_AFTER = 4500;

  const hash = (a: number, b: number) => {
    const s = Math.sin(a * 127.1 + b * 311.7) * 43758.5453;
    return s - Math.floor(s);
  };

  const LAYERS = 9;
  /** Profundidad a la que están el faro y el barco: de ahí hacia la orilla, el agua va por delante */
  const FLOAT = 2 / (LAYERS + 1);
  let afloat: { x: number; half: number }[] = [];
  // `glade`: pertenece al reflejo; x va entonces en anchos del reflejo desde su centro
  type Glint = { x: number; t: number; seed: number; glade: boolean };
  let glints: Glint[] = [];
  let width = 0, height = 0, sunX = 0;
  let clock = 0, speed = 1, awakeUntil = 0, last = 0, frame = 0, visible = false;
  let pointer = { x: 0, y: 0, force: 0, goal: 0 };
  let splashes: { x: number; y: number; age: number }[] = [];
  const sky = { x: 0, y: 0, r: 0, horizon: 0 };
  const rock = hero.querySelector('[data-rock]');
  const boat = hero.querySelector<SVGGElement>('[data-boat]');
  const gulls = [...hero.querySelectorAll<SVGPathElement>('[data-gull]')].map((el, i) => {
    const [x, y, size, nightX = x, nightY = y] = el.dataset.gull!.split(',').map(Number);
    return { el, x, y, nightX, nightY, size, phase: i * 1.9, away: 0, side: x < 0 ? -1 : 1 };
  });
  const cursor = { x: -9999, y: -9999 };
  let colors = { far: [0, 0, 0], near: [0, 0, 0], crest: '', crestAlpha: 0, shade: '', glint: '', touch: '' };

  function resize() {
    const box = canvas.getBoundingClientRect();
    const dpr = Math.min(devicePixelRatio || 1, 2);
    width = box.width;
    height = box.height;
    for (const c of [ctx, frontCtx]) {
      c.canvas.width = Math.round(width * dpr);
      c.canvas.height = Math.round(height * dpr);
      c.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    const disc = sun.getBoundingClientRect();
    sunX = disc.left + disc.width / 2 - box.left;
    const zone = hero.getBoundingClientRect();
    Object.assign(sky, { x: sunX, y: disc.top + disc.height / 2 - zone.top, r: disc.width / 2, horizon: box.top - zone.top });
    if (rock) {
      const r = rock.getBoundingClientRect();
      afloat = [{ x: r.left + r.width / 2 - box.left, half: r.width * 0.47 }];
    }
    glints = [];
    const rows = Math.round(height / 7);
    for (let r = 0; r < rows; r++) {
      const t = (r + 0.4) / rows;
      for (let k = 0; k < 5; k++) glints.push({ x: (hash(r, k) + hash(k + 9, r) - 1) * 1.1, t, seed: hash(r + 7, k), glade: true });
      const gap = 90 + t * 190;
      for (let k = 0; k * gap < width; k++) if (hash(r, k + 40) > 0.55) glints.push({ x: (k + hash(k, r)) * gap, t, seed: hash(r + 7, k), glade: false });
    }
    wake();
  }

  const depth = (t: number) => Math.pow(t, 1.45) * height;
  const mix = (t: number) => `rgb(${colors.far.map((v, i) => Math.round(v + (colors.near[i] - v) * t)).join(' ')})`;

  /** Altura del agua en x, para una fila a profundidad t (0 horizonte, 1 orilla) */
  function surface(x: number, t: number) {
    const base = depth(t), long = 0.05 / (1 + t * 7);
    let y = base + (Math.sin(x * long + clock * 0.9 + t * 23) + 0.55 * Math.sin(x * long * 1.9 - clock * 0.7 + t * 41)) * (0.7 + 6.5 * t);
    // Onda alrededor del puntero, aplastada por la perspectiva
    const dx = (x - pointer.x) / (110 + 90 * t), dy = (base - pointer.y) / (26 + 34 * t);
    const d = Math.hypot(dx, dy);
    const near = pointer.force * Math.exp(-d * d * 0.55);
    y -= near * (9 + 11 * t) * Math.cos(d * 3.2 - clock * 3);
    return { y, near };
  }

  /** Destello en forma de huso */
  function spindle(c: CanvasRenderingContext2D, x: number, y: number, half: number, thick: number) {
    c.beginPath();
    c.moveTo(x - half, y);
    c.quadraticCurveTo(x, y - thick * 2, x + half, y);
    c.quadraticCurveTo(x, y + thick * 2, x - half, y);
    c.fill();
  }

  function draw() {
    let c = ctx;
    for (const plane of [ctx, frontCtx]) {
      plane.clearRect(0, 0, width, height);
      plane.lineCap = plane.lineJoin = 'round';
      plane.globalAlpha = 1;
    }
    c.fillStyle = mix(0);
    // El fondo solo asoma hasta la primera ola de delante (con margen para cuando esta baja)
    const back = Math.min(height, depth(FLOAT) + 26);
    c.fillRect(0, 0, width, back);

    // Las crestas brillan más cuanto más cerca del reflejo
    const light = c.createLinearGradient(sunX - sky.r * 2.6, 0, sunX + sky.r * 2.6, 0);
    light.addColorStop(0, `rgb(${colors.crest} / 0.12)`);
    light.addColorStop(0.5, `rgb(${colors.crest} / ${colors.crestAlpha})`);
    light.addColorStop(1, `rgb(${colors.crest} / 0.12)`);
    for (let i = 1; i <= LAYERS; i++) {
      const t = i / (LAYERS + 1);
      c = t < FLOAT ? ctx : frontCtx;
      const bottom = t < FLOAT ? back : height;
      const crest = new Path2D();
      for (let x = -10; x <= width + 10; x += 10) crest.lineTo(x, surface(x, t).y);
      const body = new Path2D(crest);
      body.lineTo(width + 10, bottom);
      body.lineTo(-10, bottom);
      c.fillStyle = mix(t);
      c.fill(body);
      c.strokeStyle = light;
      c.lineWidth = 0.8 + 1.4 * t;
      c.stroke(crest);
    }

    // Reflejo oscuro y espuma alrededor de lo que flota
    for (const { x: mid, half } of afloat) {
      c.fillStyle = colors.shade;
      for (let k = 0; k < 7; k++) {
        const t = FLOAT + 0.025 + k * 0.032;
        const w = half * (0.8 - k * 0.085) * (0.85 + 0.15 * Math.sin(clock * 1.3 + k * 2));
        const x = mid + Math.sin(clock * 0.9 + k * 1.7) * half * 0.07;
        c.globalAlpha = 0.42 - k * 0.05;
        spindle(c, x, surface(x, t).y, w, 1 + 5 * t);
      }
      c.strokeStyle = `rgb(${colors.crest})`;
      for (const [grow, drop, alpha] of [[1.04, 0, 0.95], [1.22, 4.5, 0.45]]) {
        c.globalAlpha = alpha;
        c.lineWidth = 2;
        c.beginPath();
        for (let x = mid - half * grow; x <= mid + half * grow; x += 4)
          c.lineTo(x, surface(x, FLOAT).y + drop + Math.sin(x * 0.16 + clock * 1.8 + drop) * 1.3);
        c.stroke();
      }
    }

    for (const g of glints) {
      const { t, seed } = g;
      c = t < FLOAT ? ctx : frontCtx;
      const x = g.glade ? sunX + g.x * sky.r * (0.62 + 0.3 * t) : g.x;
      const { y, near } = surface(x, t);
      const shimmer = 0.5 + 0.5 * Math.sin(clock * (0.9 + seed) + seed * 40);
      const half = g.glade ? sky.r * (0.05 + 0.1 * t) * (0.5 + shimmer) * (1.25 - Math.abs(g.x)) : (4 + 15 * t) * (0.5 + 0.5 * shimmer);
      const thick = 0.7 + (g.glade ? 2.4 : 1.1) * t;
      c.fillStyle = near > 0.35 ? colors.touch : g.glade ? colors.glint : `rgb(${colors.crest})`;
      c.globalAlpha = g.glade ? (0.35 + 0.65 * shimmer) * (1.1 - Math.abs(g.x) * 0.7) * (1 - t * 0.25) : 0.12 + shimmer * 0.3;
      spindle(c, x, y, half, thick);
    }

    // Anillos al tocar el agua
    c = frontCtx;
    c.strokeStyle = colors.touch;
    for (const p of splashes)
      for (const delay of [0, 0.35]) {
        const age = p.age - delay;
        if (age <= 0) continue;
        c.globalAlpha = Math.max(0, 1 - p.age / 2.2) * 0.8;
        c.lineWidth = 2;
        c.beginPath();
        c.ellipse(p.x, p.y, age * 95, age * 30, 0, 0, Math.PI * 2);
        c.stroke();
      }
    c.globalAlpha = 1;
  }

  const gullShape = (w: number, beat: number) => {
    const tip = -w * (0.12 + 0.42 * beat), lift = -w * (0.52 + 0.2 * beat);
    return `M${-w} ${tip}Q${-w * 0.45} ${lift} 0 0Q${w * 0.45} ${lift} ${w} ${tip}`;
  };
  // Media silueta (orejas, ala con dedos, cola) y su reflejo
  const batShape = (w: number, beat: number) => {
    const up = -0.34 * beat;
    const half = (s: number) => {
      const p = (x: number, y: number) => `${(s * x * w).toFixed(1)} ${(y * w).toFixed(1)}`;
      return `M${p(0, -0.15)}L${p(0.05, -0.17)}L${p(0.1, -0.33)}L${p(0.15, -0.1)}Q${p(0.28, -0.06 + up * 0.3)} ${p(0.46, -0.3 + up * 0.8)}Q${p(0.82, -0.26 + up * 1.2)} ${p(1, 0.12 + up * 1.5)}Q${p(0.82, -0.02 + up)} ${p(0.68, 0.18 + up * 0.8)}Q${p(0.52, 0.02 + up * 0.6)} ${p(0.38, 0.24 + up * 0.4)}Q${p(0.24, 0.1)} ${p(0.13, 0.22)}L${p(0, 0.38)}Z`;
    };
    return half(1) + half(-1);
  };

  function drawSky(dt: number) {
    const night = document.documentElement.dataset.theme === 'dark';
    for (const g of gulls) {
      const { r } = sky;
      const wing = Math.max(night ? 10 : 8, r * (night ? 0.115 : 0.085)) * g.size;
      let x = sky.x + ((night ? g.nightX : g.x) + Math.sin(clock * 0.35 + g.phase) * 0.07) * r;
      let y = sky.y + ((night ? g.nightY : g.y) + Math.sin(clock * 0.6 + g.phase * 2) * 0.035) * r;
      const scared = Math.hypot(x - cursor.x, y - cursor.y) < 90 ? 1 : 0;
      g.away += (scared - g.away) * (1 - Math.exp(-dt * (scared ? 6 : 1.4)));
      x += g.side * g.away * 46;
      y -= g.away * 58;
      // Aletea y planea a ratos; si se asusta, más deprisa
      const beat = Math.sin(clock * (night ? 10 : 7) + g.phase * 3) * (0.25 + 0.75 * Math.max(0, Math.sin(clock * 0.8 + g.phase)) + g.away);
      // Sobre la cara iluminada de la luna van oscuras; en su sombra y en el cielo, claras
      const [mx, my] = [(x - sky.x) / r, (y - sky.y) / r];
      const inside = Math.hypot(mx, my) < 1 && mx < 0.8 * Math.sqrt(1 - my * my);
      g.el.setAttribute('d', (night ? batShape : gullShape)(wing, beat));
      g.el.setAttribute('transform', `translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${(g.phase * 5) % 14 - 7})`);
      const tone = night && !inside ? '#a893c0' : '#26142d';
      g.el.setAttribute('fill', night ? tone : 'none');
      g.el.setAttribute('stroke', night ? 'none' : tone);
      g.el.style.display = y > sky.horizon - 14 ? 'none' : '';
      g.el.setAttribute('stroke-width', String(Math.max(1.6, wing * 0.13)));
    }
    if (boat) {
      const scale = Math.max(0.5, Math.min(1.15, sky.r / 215));
      const x = sky.x - sky.r * (1.42 + Math.sin(clock * 0.16) * 0.1);
      // Sube y baja con la ola que lo tapa
      const y = sky.horizon + surface(x, FLOAT).y - 1.5 * scale;
      afloat = [{ x, half: 31 * scale }];
      boat.setAttribute('transform', `translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${(Math.sin(clock * 0.9) * 2.2).toFixed(2)}) scale(${scale.toFixed(2)})`);
    }
  }

  function tick(now: number) {
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    if (still.matches) {
      frame = 0;
      drawSky(0);
      draw();
      return;
    }
    const awake = now < awakeUntil;
    speed += ((awake ? 1 : 0) - speed) * (1 - Math.exp(-dt * (awake ? 4 : 1.6)));
    pointer.force += ((awake ? pointer.goal : 0) - pointer.force) * (1 - Math.exp(-dt * 3.5));
    clock += dt * speed;
    splashes = splashes.map((p) => ({ ...p, age: p.age + dt })).filter((p) => p.age < 2.2);
    drawSky(dt);
    draw();
    frame = visible && (awake || speed > 0.01 || pointer.force > 0.01) ? requestAnimationFrame(tick) : 0;
  }
  function wake() {
    awakeUntil = performance.now() + CALM_AFTER;
    if (frame || !visible) return;
    last = performance.now();
    frame = requestAnimationFrame(tick);
  }
  function paint() {
    const night = document.documentElement.dataset.theme === 'dark';
    colors = night
      ? { far: [44, 92, 92], near: [11, 32, 36], crest: '196 190 226', crestAlpha: 0.7, shade: '#0a1d21', glint: '#fbf6ee', touch: '#d8b2ea' }
      : { far: [214, 235, 227], near: [122, 184, 163], crest: '255 255 255', crestAlpha: 0.85, shade: '#4f7f7b', glint: '#f59a5c', touch: '#5f2a75' };
    wake();
  }

  const follow = (e: PointerEvent) => {
    const box = canvas.getBoundingClientRect();
    const zone = hero.getBoundingClientRect();
    cursor.x = e.clientX - zone.left;
    cursor.y = e.clientY - zone.top;
    pointer.x = e.clientX - box.left;
    pointer.y = Math.max(0, e.clientY - box.top);
    // Por encima del horizonte el mar apenas lo nota
    pointer.goal = Math.max(0, 1 - Math.max(0, box.top - e.clientY) / 160);
    wake();
  };
  hero.addEventListener('pointermove', follow);
  hero.addEventListener('pointerdown', (e) => {
    follow(e);
    const box = canvas.getBoundingClientRect();
    if (e.clientY > box.top && !still.matches) splashes.push({ x: e.clientX - box.left, y: e.clientY - box.top, age: 0 });
  });
  hero.addEventListener('pointerleave', () => {
    pointer.goal = 0;
    cursor.x = cursor.y = -9999;
  });
  addEventListener('scroll', wake, { passive: true });
  new IntersectionObserver((entries) => {
    // Pueden llegar varios avisos juntos: vale el último
    visible = entries[entries.length - 1].isIntersecting;
    if (visible) wake();
  }).observe(canvas);
  const sizes = new ResizeObserver(resize);
  sizes.observe(canvas);
  sizes.observe(hero);
  new MutationObserver(paint).observe(document.documentElement, { attributeFilter: ['data-theme'] });
  paint();
}
