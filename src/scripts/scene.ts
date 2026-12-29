/**
 * Los siete proyectos como módulos 3D que recorren la página con el scroll.
 *
 * - Una unidad del mundo es un píxel en el plano z = 0, así los huecos del HTML ([data-slot]) mandan en la composición.
 * - Cada módulo tiene cinco paradas: anillo, estantería, su proyecto (o la pila), placa de tecnologías y abanico.
 *   El scroll dice cuánto lleva de camino entre una y la siguiente.
 * - El lienzo se mueve con la página y no fijo: así el 3D y el texto no se separan ni un fotograma.
 * - Solo se dibuja cuando algo cambia. Con movimiento reducido no hay viajes: cada módulo está en su sitio.
 */
import {
  AmbientLight, BoxGeometry, Color, DirectionalLight, ExtrudeGeometry, Group, MathUtils, Mesh, MeshBasicMaterial,
  MeshPhysicalMaterial, MeshStandardMaterial, NeutralToneMapping, PCFShadowMap, PerspectiveCamera, PlaneGeometry, PMREMGenerator, Quaternion,
  Euler, Scene, Shape, ShapeGeometry, SRGBColorSpace, TextureLoader, Vector3, WebGLRenderer,
} from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { blob, contacts, cover, spine, textMask } from './covers';
import { look } from './modules';

const W = 300, H = 400, CAM = 1500;
const { clamp, lerp, smoothstep, damp } = MathUtils;
const calm = matchMedia('(prefers-reduced-motion: reduce)');
const $$ = <T extends HTMLElement>(q: string) => [...document.querySelectorAll<T>(q)];

interface Pose { x: number; y: number; z: number; s: number; q: Quaternion }
interface Box { x: number; y: number; w: number; h: number; top: number }
const pose = (): Pose => ({ x: 0, y: 0, z: 0, s: 1, q: new Quaternion() });

function roundedRect(w: number, h: number, r: number) {
  const s = new Shape(), a = w / 2, b = h / 2;
  s.moveTo(-a + r, -b).lineTo(a - r, -b).absarc(a - r, -b + r, r, -Math.PI / 2, 0, false);
  s.lineTo(a, b - r).absarc(a - r, b - r, r, 0, Math.PI / 2, false);
  s.lineTo(-a + r, b).absarc(-a + r, b - r, r, Math.PI / 2, Math.PI, false);
  s.lineTo(-a, -b + r).absarc(-a + r, -b + r, r, Math.PI, Math.PI * 1.5, false);
  return s;
}
/** Plano con esquinas redondas y la textura ajustada a su tamaño */
function card(w: number, h: number, r: number) {
  const g = new ShapeGeometry(roundedRect(w, h, r), 8);
  const p = g.attributes.position, uv = g.attributes.uv;
  for (let i = 0; i < p.count; i++) uv.setXY(i, p.getX(i) / w + 0.5, p.getY(i) / h + 0.5);
  return g;
}

export async function start() {
  const canvas = document.querySelector<HTMLCanvasElement>('[data-scene]')!;
  const list: { slug: string; title: string }[] = JSON.parse(canvas.dataset.scene!);
  const N = list.length;
  let running = false, last = 0, awake = 0, slow = 0;
  await document.fonts.load('700 40px "Mona Sans Variable"');

  const renderer = new WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
  renderer.toneMapping = NeutralToneMapping;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = PCFShadowMap;
  const scene = new Scene();
  const camera = new PerspectiveCamera(40, 1, 50, 6000);
  camera.position.z = CAM;
  const room = new PMREMGenerator(renderer);
  scene.environment = room.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environmentIntensity = 0.55;
  scene.add(new AmbientLight('#ffffff', 0.7));
  const sun = new DirectionalLight('#ffffff', 1.9);
  sun.position.set(-500, 900, 1500);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  sun.shadow.radius = 5;
  sun.shadow.normalBias = 2;
  sun.shadow.intensity = 0.55;
  sun.shadow.camera.near = 100;
  sun.shadow.camera.far = 4500;
  scene.add(sun);

  /* ---------- Módulos ---------- */
  const gold = contacts();
  const shade = blob();
  const face = card(W - 6, H - 6, 17);
  const modules = list.map(({ slug, title }, i) => {
    const l = look(slug);
    const D = i < 3 ? 70 : 58;
    const group = new Group();
    const shell = new ExtrudeGeometry(roundedRect(W - 6, H - 6, 17), { depth: D - 6, bevelSize: 3, bevelThickness: 3, bevelSegments: 3, curveSegments: 8 });
    shell.translate(0, 0, -(D - 6) / 2);
    const paint = { roughness: 0.55, specularIntensity: 0.3 };
    const front = new MeshPhysicalMaterial({ ...paint, map: cover(slug, title, l) });
    const parts = [
      new Mesh(shell, new MeshPhysicalMaterial({ ...paint, color: l.color })),
      new Mesh(face, front),
      new Mesh(face, front),
      new Mesh(new PlaneGeometry(D - 8, H - 44), new MeshPhysicalMaterial({ ...paint, map: spine(title, l, D - 8, H - 44) })),
      new Mesh(new BoxGeometry(W * 0.66, 22, D * 0.34), new MeshStandardMaterial({ map: gold, roughness: 0.3, metalness: 0.35 })),
    ];
    parts[1].position.z = D / 2 + 0.4;
    parts[2].position.z = -D / 2 - 0.4;
    parts[2].rotation.y = Math.PI;
    parts[3].position.x = -W / 2 - 0.4;
    parts[3].rotation.y = -Math.PI / 2;
    parts[4].position.y = -H / 2 - 9;
    parts.forEach((m) => { m.castShadow = m.receiveShadow = true; });
    group.add(...parts);
    scene.add(group);
    return { slug, D, group, now: pose(), pull: 0, techPull: 0, rise: 0, enter: 0, fresh: true };
  });

  /* ---------- Placas donde se enchufan ---------- */
  const board = () => {
    const base = new Mesh(new BoxGeometry(1, 1, 1), new MeshStandardMaterial({ roughness: 0.5, metalness: 0.1 }));
    base.receiveShadow = true;
    const glow = new Mesh(new PlaneGeometry(1, 1), new MeshBasicMaterial({ map: shade, transparent: true, depthWrite: false, toneMapped: false }));
    const leds = modules.map(() => new Mesh(new BoxGeometry(14, 4, 2), new MeshBasicMaterial({ toneMapped: false })));
    scene.add(base, glow, ...leds);
    return { base, glow, leds };
  };
  const boards = { shelf: board(), tech: board() };

  /* ---------- Capturas ---------- */
  const loader = new TextureLoader();
  const shots = $$<HTMLButtonElement>('.shot').map((button, n) => {
    const material = new MeshBasicMaterial({ transparent: true, toneMapped: false, opacity: 0 });
    const mesh = new Mesh(card(1, 1, 0.1), material);
    mesh.castShadow = true;
    mesh.visible = false;
    scene.add(mesh);
    const owner = modules.find((m) => m.slug === button.parentElement!.querySelector<HTMLElement>('[data-slot]')!.dataset.slug)!;
    const order = [...button.parentElement!.querySelectorAll('.shot')].indexOf(button);
    const shot = { button, mesh, material, owner, order, n, box: null as unknown as Box, out: 0, hover: 0, ready: false, asked: false };
    for (const [on, off] of [['pointerenter', 'pointerleave'], ['focus', 'blur']]) {
      button.addEventListener(on, () => { shot.hover = 1; wake(); });
      button.addEventListener(off, () => { shot.hover = 0; wake(); });
    }
    return shot;
  });
  const lift = shots.map(() => 0);
  const load = (shot: (typeof shots)[number]) => {
    shot.asked = true;
    loader.load(shot.button.dataset.zoom!, (t) => {
      t.colorSpace = SRGBColorSpace;
      t.anisotropy = 8;
      shot.material.map = t;
      shot.material.needsUpdate = true;
      shot.ready = true;
      wake();
    }, undefined, () => shot.button.querySelector('img')!.style.setProperty('opacity', '1'));
  };

  /* ---------- Titular: escribe solo profundidad, y las letras del HTML tapan lo que pasa por detrás ---------- */
  const heading = document.querySelector<HTMLElement>('[data-mask]')!;
  const mask = new Mesh(new PlaneGeometry(), new MeshBasicMaterial({ colorWrite: false, alphaTest: 0.5, alphaToCoverage: true }));
  mask.renderOrder = -1;
  scene.add(mask);

  /* ---------- Medidas ---------- */
  const slotEls = {
    ring: document.querySelector<HTMLElement>('[data-slot=ring]')!,
    shelf: document.querySelector<HTMLElement>('[data-slot=shelf]')!,
    stack: document.querySelector<HTMLElement>('[data-slot=stack]')!,
    tech: document.querySelector<HTMLElement>('[data-slot=tech]')!,
    fan: document.querySelector<HTMLElement>('[data-slot=fan]')!,
  };
  const own = new Map($$('[data-slot=own]').map((el) => [el.dataset.slug!, el]));
  const stacked = modules.filter((m) => !own.has(m.slug));
  let vw = 0, vh = 0, pad = 0, limit = 0, dpr = Math.min(devicePixelRatio, 2);
  let box = {} as Record<keyof typeof slotEls, Box>;
  let maskBox: Box;
  let stops: Box[][] = [];
  const measureBox = (el: HTMLElement): Box => {
    const r = el.getBoundingClientRect();
    return { x: r.left + r.width / 2 - vw / 2, y: r.top + scrollY + r.height / 2, top: r.top + scrollY, w: r.width, h: r.height };
  };
  function measure() {
    vw = document.documentElement.clientWidth;
    vh = innerHeight;
    pad = Math.round(vh * 0.12);
    limit = document.documentElement.scrollHeight - vh;
    box = Object.fromEntries(Object.entries(slotEls).map(([k, el]) => [k, measureBox(el)])) as typeof box;
    stops = modules.map((m) => [box.ring, box.shelf, own.has(m.slug) ? measureBox(own.get(m.slug)!) : box.stack, box.tech, box.fan]);
    for (const shot of shots) {
      shot.box = measureBox(shot.button);
      shot.mesh.geometry.dispose();
      shot.mesh.geometry = card(shot.box.w, shot.box.h, 12);
    }
    renderer.setPixelRatio(dpr);
    renderer.setSize(vw, vh + pad * 2);
    camera.aspect = vw / (vh + pad * 2);
    camera.fov = 2 * MathUtils.radToDeg(Math.atan((vh / 2 + pad) / CAM));
    camera.updateProjectionMatrix();
    const s = sun.shadow.camera;
    s.left = -vw / 2 - 250; s.right = vw / 2 + 250; s.top = vh * 0.75 + 300; s.bottom = -vh * 0.75 - 300;
    s.updateProjectionMatrix();
    maskBox = measureBox(heading);
    const m = mask.material as MeshBasicMaterial;
    m.map?.dispose();
    m.map = textMask(heading, dpr);
    m.needsUpdate = true;
    mask.scale.set(maskBox.w, maskBox.h, 1);
    wake();
  }

  /* ---------- Entrada del usuario ---------- */
  const pointer = { x: 0, y: 0, cx: -9999, cy: -9999, sx: 0, sy: 0 };
  let pick = -1; // módulo señalado en la estantería
  let row = -1; // proyecto señalado en la pila
  const picks = $$('[data-pick]');
  picks.forEach((a, i) => {
    a.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') { pick = i; wake(); } });
    a.addEventListener('focus', () => { if (a.matches(':focus-visible')) { pick = i; wake(); } });
    a.addEventListener('blur', () => { pick = -1; wake(); });
  });
  slotEls.shelf.addEventListener('pointerleave', () => { pick = -1; wake(); });
  const rows = $$('[data-row]');
  rows.forEach((el, i) => {
    el.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') { row = i; wake(); } });
    el.addEventListener('focusin', () => { row = i; wake(); });
  });
  document.querySelector('[data-rows]')!.addEventListener('pointerleave', () => { row = -1; wake(); });
  const techs = $$<HTMLButtonElement>('button[data-tech]');
  let techOn: number[] = [];
  const setTech = (b: HTMLButtonElement) => {
    techs.forEach((t) => t.setAttribute('aria-pressed', String(t === b)));
    techOn = b.dataset.tech!.split(',').map(Number);
    wake();
  };
  techs.forEach((b) => ['pointerenter', 'focus', 'click'].forEach((e) => b.addEventListener(e, () => setTech(b))));
  setTech(techs.find((b) => b.dataset.text === 'FastAPI') ?? techs[0]);

  addEventListener('pointermove', (e) => {
    pointer.cx = e.clientX;
    pointer.cy = e.clientY;
    if (e.pointerType !== 'mouse') return;
    pointer.x = (e.clientX / vw) * 2 - 1;
    pointer.y = (e.clientY / vh) * 2 - 1;
    wake();
  }, { passive: true });

  /* ---------- Composiciones ---------- */
  const e = new Euler(), q1 = new Quaternion(), up = new Vector3(0, 1, 0), v = new Vector3();
  const turn = (out: Quaternion, x: number, y: number, z: number) => out.setFromEuler(e.set(x, y, z, 'YXZ'));
  const still = () => calm.matches;
  let spin = 0.35;

  function ring(i: number, out: Pose) {
    const b = box.ring;
    const s = Math.min(b.w / (vw < 1024 ? 1130 : 1060), b.h / 790);
    const a = (i / N) * Math.PI * 2 + spin + (still() ? 0 : scrollY * 0.0016);
    const tilt = turn(q1, 0.3 + pointer.sy * 0.09, 0, -0.13 + pointer.sx * 0.05);
    v.set(Math.sin(a) * 440, 0, Math.cos(a) * 440).applyQuaternion(tilt).multiplyScalar(s);
    out.x = b.x + v.x + (vw < 1024 ? 0 : 14);
    out.y = Math.min(b.y, b.top + 345 * s) - v.y; // pegado al nombre, que tapa la parte de atrás
    out.z = v.z;
    out.s = s;
    out.q.copy(tilt).multiply(new Quaternion().setFromAxisAngle(up, a));
  }

  /** Coloca los lomos en fila; el que se saca gira hasta enseñar la portada */
  function rack(b: Box, pulls: number[], full: boolean) {
    const gap = 13;
    const size = (m: (typeof modules)[number], p: number) => lerp(m.D, full ? W * 1.12 : m.D, p) + gap;
    const room = modules.reduce((n, m) => n + m.D + gap, 0) + (full ? W * 1.12 - 58 : 0);
    const s = Math.min((full ? vw * 0.97 : b.w) / room, (b.h - 30) / (H * (full ? 1.12 : 1.34)), 1.15);
    const total = modules.reduce((n, m, i) => n + size(m, pulls[i]), 0) * s;
    const floor = b.y + b.h / 2 - 26;
    let x = b.x - total / 2;
    return modules.map((m, i) => {
      const w = size(m, pulls[i]) * s, p = pulls[i];
      const at = { x: x + w / 2, left: x, w, y: floor - (H / 2) * s - p * (full ? 26 : H * 0.27) * s, z: full ? lerp(-W / 2, 50, p) * s : (-W / 2) * s, s, turn: full ? lerp(Math.PI / 2, -0.22, p) : Math.PI / 2, floor, total };
      x += w;
      return at;
    });
  }
  type Rack = ReturnType<typeof rack>;

  function stack(i: number, active: number[], out: Pose) {
    const b = box.stack;
    const s = Math.min(b.h / 860, b.w / 350, 0.95);
    // Junto al que está de pie hace falta más hueco
    const gap = (j: number) => 92 + 175 * active[j] + 215 * active[j + 1];
    let y = 0, total = 0;
    for (let j = 0; j < active.length - 1; j++) {
      if (j < i) y += gap(j);
      total += gap(j);
    }
    const a = active[i];
    out.x = b.x;
    out.y = b.y + (y - total / 2) * s;
    out.z = (i * 50 + a * 40 - 100) * s;
    out.s = s;
    turn(out.q, lerp(-1.12, -0.06, a) + pointer.sy * 0.06, lerp(0, -0.16, a) + pointer.sx * 0.1, 0);
  }

  function fan(i: number, out: Pose) {
    const b = box.fan;
    const s = clamp(b.h / 400, 0.5, 1.05) * (vw < 640 ? 0.85 : 1);
    const R = 1350 * s;
    const drift = still() ? 0 : (limit - scrollY) / vh;
    const a = (i - (N - 1) / 2) * 0.165 + clamp(drift, -1, 1) * 0.35 - pointer.sx * 0.04;
    const m = modules[i];
    out.x = b.x + Math.sin(a) * (R + m.rise * 60);
    out.y = b.top + b.h * 0.1 + (H / 2) * s + R - Math.cos(a) * (R + m.rise * 60);
    out.z = i * 74 * s - 200 * s;
    out.s = s;
    turn(out.q, 0, 0.12, -a);
  }

  /** De 0 a 1 según entra en pantalla la parada `b` */
  const arrival = (b: Box, stop: number) => {
    const from = Math.min(b.top - vh * (stop === 2 ? 0.72 : 0.98), limit - vh * 0.5);
    const to = Math.min(b.y - vh * (stop === 3 ? 0.72 : 0.56), limit - 2);
    if (still()) return scrollY >= (from + to) / 2 ? 1 : 0;
    return clamp((scrollY - from) / Math.max(1, to - from), 0, 1);
  };

  /* ---------- Bucle ---------- */
  const A = pose(), B = pose();
  const dark = new Color('#24262c'), light = new Color('#3a3d45');
  function wake() {
    awake = performance.now();
    if (running) return;
    running = true;
    last = awake;
    requestAnimationFrame(frame);
  }
  function at(kind: number, i: number, racks: [Rack, Rack], stackOn: number[], out: Pose) {
    if (kind === 0) return ring(i, out);
    if (kind === 1 || kind === 3) {
      const r = racks[kind === 1 ? 0 : 1][i];
      out.x = r.x; out.y = r.y; out.z = r.z; out.s = r.s;
      turn(out.q, 0, r.turn, 0);
      return;
    }
    if (kind === 4) return fan(i, out);
    const m = modules[i], slot = own.get(m.slug);
    if (!slot) return stack(stacked.indexOf(m), stackOn, out);
    const b = stops[i][2];
    const view = clamp((b.y - scrollY) / vh - 0.5, -1, 1);
    out.x = b.x; out.y = b.y; out.z = -70;
    out.s = Math.min(b.w / W, b.h / (H + 20));
    turn(out.q, pointer.sy * 0.07 + (still() ? 0 : view * 0.16), pointer.sx * 0.13 - 0.1 - (still() ? 0 : view * 0.4), 0);
  }

  const stackOn = stacked.map((_, i): number => (i ? 0 : 1));
  function frame(time: number) {
    const dt = clamp((time - last) / 1000, 0.001, 0.05);
    // Si el equipo no llega, menos resolución y sin sombras
    slow = lerp(slow, time - last, 0.04);
    if (slow > 30 && dpr > 1) { dpr = 1; slow = 0; measure(); }
    last = time;
    update(dt);
    renderer.render(scene, camera);
    // El anillo gira solo unos segundos después de cada gesto y luego descansa
    if (time - awake < (still() ? 700 : scrollY < vh ? 9000 : 1600)) requestAnimationFrame(frame);
    else running = false;
  }

  function update(dt: number) {
    const now = performance.now();
    const ease = (a: number, b: number, k: number) => (still() ? b : damp(a, b, k, dt));
    pointer.sx = still() ? 0 : ease(pointer.sx, pointer.x, 5);
    pointer.sy = still() ? 0 : ease(pointer.sy, pointer.y, 5);
    if (!still()) spin -= dt * 0.2 * clamp((9000 - (now - awake)) / 2500, 0, 1);

    canvas.style.transform = `translate3d(0,${scrollY - pad}px,0)`;
    const mid = scrollY + vh / 2;
    sun.shadow.needsUpdate = true;

    /* Quién está fuera en la estantería: el que señala el ratón o, si no, el que toca según el scroll */
    const shelfAt = (box.shelf.y - scrollY) / vh;
    const auto = shelfAt < 0.62 && shelfAt > -0.1 ? clamp(Math.floor(((0.62 - shelfAt) / 0.4) * N), 0, N - 1) : -1;
    const chosen = pick >= 0 ? pick : auto;
    const arrived = stops.map((list) => list.map((b, stop) => arrival(b, stop)));
    modules.forEach((m, i) => {
      m.pull = ease(m.pull, i === chosen && arrived[i][1] > 0.75 ? 1 : 0, 7);
      m.techPull = ease(m.techPull, techOn.includes(i) && arrived[i][3] > 0.9 ? 1 : 0, 8);
    });
    let nearest = row;
    if (nearest < 0) {
      let best = Infinity;
      rows.forEach((el, i) => { const r = el.getBoundingClientRect(), d = Math.abs(r.top + r.height / 2 - vh * 0.5); if (d < best) { best = d; nearest = i; } });
    }
    rows.forEach((el, i) => el.toggleAttribute('data-on', i === nearest));
    stackOn.forEach((a, i) => { stackOn[i] = ease(a, i === nearest ? 1 : 0, 7); });

    const racks: [Rack, Rack] = [rack(box.shelf, modules.map((m) => m.pull), true), rack(box.tech, modules.map((m) => m.techPull), false)];
    racks[0].forEach((r, i) => { picks[i].style.left = `${r.left - (box.shelf.x - box.shelf.w / 2)}px`; picks[i].style.width = `${r.w}px`; });

    modules.forEach((m, i) => {
      m.enter = still() ? 1 : clamp(m.enter + dt / 1.5, 0, 1);
      /* Parada anterior, siguiente y cuánto queda */
      let k = 0;
      while (k < 3 && arrived[i][k + 1] >= 1) k++;
      const p = arrived[i][k + 1];
      const delay = k === 0 || k >= 2 ? (i / N) * 0.35 : 0;
      const t = still() ? p : smoothstep(p, delay, delay + 0.65);
      at(k, i, racks, stackOn, A);
      at(k + 1, i, racks, stackOn, B);
      const arc = still() ? 0 : Math.sin(t * Math.PI) * 160;
      // En pantallas estrechas dan la vuelta por fuera para no tapar el texto
      const around = !still() && vw < 1024 ? Math.sin(t * Math.PI) ** 0.7 * vw : 0;
      const x = lerp(A.x, B.x, t) + around, y = lerp(A.y, B.y, t), z = lerp(A.z, B.z, t) + arc, s = lerp(A.s, B.s, t);
      A.q.slerp(B.q, t);
      const n = m.now;
      if (still() || m.fresh || Math.abs(n.y - y) > vh * 1.5) {
        n.x = x; n.y = y; n.z = z; n.s = s; n.q.copy(A.q);
        m.fresh = false;
      } else {
        const f = 14;
        n.x = damp(n.x, x, f, dt); n.y = damp(n.y, y, f, dt); n.z = damp(n.z, z, f, dt); n.s = damp(n.s, s, f, dt);
        n.q.slerp(A.q, 1 - Math.exp(-f * dt));
      }
      /* Al cargar, los módulos llegan uno tras otro */
      const intro = 1 - (1 - smoothstep(m.enter, i * 0.06, 0.6 + i * 0.06)) ** 2;
      m.group.position.set(n.x, mid - n.y - (1 - intro) * 260, n.z - (1 - intro) * 500);
      m.group.quaternion.copy(n.q);
      m.group.scale.setScalar(Math.max(0.001, n.s * intro));
      m.group.visible = Math.abs(n.y - mid) < vh * 0.5 + pad + H * n.s && intro > 0.01;
      /* Abanico: sube el que está más cerca del puntero */
      const px = pointer.cx - vw / 2 - n.x, inFan = pointer.cy + scrollY > box.fan.top;
      m.rise = ease(m.rise, inFan && k === 3 && t > 0.9 ? Math.exp(-(px * px) / 9000) : 0, 8);
    });

    /* Capturas: salen de su módulo cuando ya está de frente */
    shots.forEach((shot, i) => {
      const near = Math.abs(shot.box.y - mid) < vh * 2;
      if (near && !shot.asked) load(shot);
      const center = (shot.box.y - shot.box.h / 2 - scrollY) / vh;
      const want = still() ? 1 : smoothstep(0.86 - center - shot.order * 0.06, 0, 0.3) * smoothstep(arrived[modules.indexOf(shot.owner)][2], 0.75, 1);
      shot.out = ease(shot.out, shot.ready ? want : 0, 9);
      lift[i] = ease(lift[i], shot.hover, 10);
      const o = shot.out, n = shot.owner.now;
      shot.mesh.visible = o > 0.01 && Math.abs(shot.box.y - mid) < vh * 0.5 + pad + shot.box.h;
      if (!shot.mesh.visible) return;
      const depth = 34 + shot.order * 34 + lift[i] * 26;
      shot.mesh.position.set(lerp(n.x, shot.box.x, o), mid - lerp(n.y + 60, shot.box.y, o), lerp(-20, depth, o));
      turn(shot.mesh.quaternion, pointer.sy * 0.05, pointer.sx * 0.09 + (1 - o) * 0.5, (1 - o) * -0.12);
      shot.mesh.scale.setScalar(lerp(0.45, 1, o));
      shot.material.opacity = Math.min(1, o * 2.5);
    });

    /* Placas y pilotos */
    const isDark = document.documentElement.dataset.theme === 'dark';
    ([['shelf', racks[0], 1], ['tech', racks[1], 3]] as const).forEach(([name, r, stop]) => {
      const { base, glow, leds } = boards[name];
      const { s, floor, total, left } = r[0];
      const show = Math.max(...arrived.map((a) => smoothstep(a[stop], 0, 0.6)));
      const visible = show > 0.01 && Math.abs(floor - mid) < vh * 0.7 + pad;
      base.visible = glow.visible = visible;
      const cx = left + total / 2, y = mid - floor - 13 * s;
      base.scale.set((total + 46 * s) * show, 20 * s, (W + 40) * s);
      base.position.set(cx, y, (-W / 2) * s);
      (base.material as MeshStandardMaterial).color.copy(isDark ? light : dark);
      glow.scale.set((total + 260 * s) * show, 54 * s, 1);
      glow.position.set(cx, y - 8 * s, (-W - 30) * s);
      leds.forEach((led, i) => {
        led.visible = visible && show > 0.95;
        led.scale.setScalar(s);
        led.position.set(r[i].x, y, 21 * s);
        // Verde: enchufado. Se apaga cuando el módulo sale de la placa o se va a otra parada
        const out = name === 'shelf' ? modules[i].pull : modules[i].techPull;
        const here = smoothstep(arrived[i][stop], 0.85, 1) * (1 - smoothstep(arrived[i][stop + 1], 0, 0.2));
        const on = here * (1 - smoothstep(out, 0, 0.4));
        (led.material as MeshBasicMaterial).color.set('#565a64').lerp(new Color('#6dffb0'), on);
      });
    });

    mask.position.set(maskBox.x, mid - maskBox.y, 0);
    mask.visible = maskBox.y + maskBox.h > scrollY - pad;
  }

  /* ---------- Avisos ---------- */
  new ResizeObserver(measure).observe(document.body);
  addEventListener('resize', measure);
  addEventListener('scroll', wake, { passive: true });
  addEventListener('themechange', () => { update(0.001); renderer.render(scene, camera); wake(); });
  calm.addEventListener('change', wake);
  canvas.addEventListener('webglcontextlost', () => document.documentElement.classList.remove('gl'));
  measure();
  canvas.dataset.ready = '';
}
