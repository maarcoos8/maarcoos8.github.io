/** Portadas, lomos y máscaras de los módulos, dibujados en canvas. */
import { CanvasTexture, SRGBColorSpace } from 'three';
import type { Look } from './modules';

type Ctx = CanvasRenderingContext2D;
const FAMILY = '"Mona Sans Variable", system-ui, sans-serif';
const TAU = Math.PI * 2;

function canvas(w: number, h: number): [HTMLCanvasElement, Ctx] {
  const c = document.createElement('canvas');
  c.width = Math.max(1, Math.round(w));
  c.height = Math.max(1, Math.round(h));
  return [c, c.getContext('2d')!];
}
function texture(c: HTMLCanvasElement) {
  const t = new CanvasTexture(c);
  t.colorSpace = SRGBColorSpace;
  t.anisotropy = 8;
  return t;
}
const disc = (x: Ctx, cx: number, cy: number, r: number) => { x.beginPath(); x.arc(cx, cy, r, 0, TAU); x.fill(); };
const box = (x: Ctx, a: number, b: number, w: number, h: number, r: number) => { x.beginPath(); x.roundRect(a, b, w, h, r); x.fill(); };

/** Un dibujo por proyecto, en un cuadrado de 720 */
const marks: Record<string, (x: Ctx, l: Look) => void> = {
  // Brújula
  orientai(x, l) {
    x.strokeStyle = l.ink;
    x.lineWidth = 26;
    x.beginPath(); x.arc(360, 360, 320, 0, TAU); x.stroke();
    x.translate(360, 360);
    x.rotate(0.62);
    x.fillStyle = l.mark;
    x.beginPath(); x.moveTo(0, -250); x.lineTo(82, 0); x.lineTo(-82, 0); x.fill();
    x.fillStyle = l.ink;
    x.beginPath(); x.moveTo(0, 250); x.lineTo(82, 0); x.lineTo(-82, 0); x.fill();
  },
  // Chincheta de mapa
  restespe(x, l) {
    x.fillStyle = l.ink;
    x.beginPath(); x.arc(360, 270, 250, Math.PI * 0.86, Math.PI * 0.14); x.lineTo(360, 720); x.closePath(); x.fill();
    x.fillStyle = l.mark;
    disc(x, 360, 270, 128);
  },
  // Filas de una tabla
  'crm-club-holidays'(x, l) {
    [1, 0.72, 0.9, 0.55, 0.8].forEach((w, i) => {
      x.fillStyle = i === 2 ? l.mark : l.ink;
      box(x, 0, i * 150, 104, 104, 22);
      box(x, 136, i * 150, 584 * w, 104, 22);
    });
  },
  // Botes en dos baldas
  midespensa(x, l) {
    x.fillStyle = l.ink;
    box(x, 0, 324, 720, 26, 13);
    box(x, 0, 694, 720, 26, 13);
    box(x, 40, 90, 150, 234, 34); disc(x, 330, 224, 100); box(x, 230, 470, 150, 224, 34);
    x.fillStyle = l.mark;
    box(x, 490, 30, 190, 294, 34); box(x, 40, 540, 150, 154, 34); disc(x, 550, 574, 120);
  },
  // Calendario con un día marcado
  eventual(x, l) {
    for (let i = 0; i < 25; i++) {
      x.fillStyle = i === 17 ? l.mark : l.ink;
      disc(x, 60 + (i % 5) * 150, 60 + Math.floor(i / 5) * 150, i === 17 ? 74 : 42);
    }
  },
  // Proyector
  wikimovies(x, l) {
    x.fillStyle = l.mark;
    x.beginPath(); x.moveTo(130, 360); x.lineTo(720, 60); x.lineTo(720, 660); x.fill();
    x.fillStyle = l.ink;
    disc(x, 130, 360, 130);
    x.fillStyle = l.color;
    disc(x, 130, 360, 46);
  },
  // Saltos entre plataformas
  'body-hop'(x, l) {
    x.fillStyle = l.ink;
    box(x, 0, 600, 210, 120, 20); box(x, 255, 440, 210, 280, 20); box(x, 510, 250, 210, 470, 20);
    x.strokeStyle = l.mark;
    x.lineWidth = 26;
    x.lineCap = 'round';
    x.beginPath(); x.arc(232, 440, 128, Math.PI * 1.02, Math.PI * 1.75); x.stroke();
    x.fillStyle = l.mark;
    disc(x, 616, 156, 84);
  },
};

function lines(x: Ctx, text: string, width: number) {
  const out: string[] = [];
  for (const word of text.split(' ')) {
    const last = out[out.length - 1];
    if (last !== undefined && x.measureText(`${last} ${word}`).width <= width) out[out.length - 1] = `${last} ${word}`;
    else out.push(word);
  }
  return out;
}

export function cover(slug: string, title: string, l: Look) {
  const [c, x] = canvas(900, 1200);
  x.fillStyle = l.color;
  x.fillRect(0, 0, 900, 1200);
  x.fillStyle = l.ink;
  let size = 150;
  let rows: string[];
  do {
    x.font = `normal 700 semi-expanded ${size}px ${FAMILY}`;
    x.letterSpacing = `${-size * 0.04}px`;
    rows = lines(x, title, 760);
    size -= 6;
  } while (size > 60 && (rows.length > 3 || rows.length * size > 300 || rows.some((r) => x.measureText(r).width > 760)));
  x.textBaseline = 'alphabetic';
  rows.forEach((r, i) => x.fillText(r, 66, 66 + size * 0.86 + i * size * 1.02));
  x.save();
  x.translate(70, 520);
  x.scale(0.82, 0.82);
  marks[slug]?.(x, l);
  x.restore();
  return texture(c);
}

export function spine(title: string, l: Look, depth: number, height: number) {
  const k = 3;
  const [c, x] = canvas(depth * k, height * k);
  x.fillStyle = l.color;
  x.fillRect(0, 0, c.width, c.height);
  x.fillStyle = l.ink;
  x.translate(c.width / 2, 24 * k);
  x.rotate(Math.PI / 2);
  x.textBaseline = 'middle';
  let size = depth * 0.56 * k;
  let rows: string[];
  const max = (height - 48) * k;
  do {
    x.font = `normal 700 semi-expanded ${size}px ${FAMILY}`;
    x.letterSpacing = `${-size * 0.03}px`;
    rows = lines(x, title, max);
    size -= 2;
  } while (rows.length * size > c.width * 0.72 || rows.some((r) => x.measureText(r).width > max));
  rows.forEach((r, i) => x.fillText(r, 0, (i - (rows.length - 1) / 2) * size * 1.08 + size * 0.04));
  return texture(c);
}

/** Contactos dorados del conector */
export function contacts() {
  const [c, x] = canvas(512, 32);
  x.fillStyle = '#17191c';
  x.fillRect(0, 0, 512, 32);
  x.fillStyle = '#e2b659';
  for (let i = 0; i < 16; i++) x.fillRect(i * 32 + 7, 0, 18, 26);
  return texture(c);
}

/** Silueta exacta del titular: lo que pase por detrás del plano queda tapado por las letras */
export function textMask(el: HTMLElement, dpr: number) {
  const area = el.getBoundingClientRect();
  const css = getComputedStyle(el);
  const [c, x] = canvas(area.width * dpr, area.height * dpr);
  x.scale(dpr, dpr);
  x.font = `normal ${css.fontWeight} semi-expanded ${css.fontSize} ${FAMILY}`;
  x.letterSpacing = css.letterSpacing;
  x.textBaseline = 'alphabetic';
  x.fillStyle = '#fff';
  const metrics = x.measureText('M');
  for (const span of el.querySelectorAll('span')) {
    const r = span.getClientRects()[0];
    const text = span.textContent!;
    const box = metrics.fontBoundingBoxAscent + metrics.fontBoundingBoxDescent;
    x.save();
    x.translate(r.left - area.left, r.top - area.top + (r.height - box) / 2 + metrics.fontBoundingBoxAscent);
    x.scale(r.width / x.measureText(text).width, 1);
    x.fillText(text, 0, 0);
    x.restore();
  }
  return texture(c);
}

export function blob() {
  const [c, x] = canvas(256, 256);
  const g = x.createRadialGradient(128, 128, 0, 128, 128, 128);
  g.addColorStop(0, 'rgba(0,0,0,.5)');
  g.addColorStop(0.5, 'rgba(0,0,0,.18)');
  g.addColorStop(1, 'rgba(0,0,0,0)');
  x.fillStyle = g;
  x.fillRect(0, 0, 256, 256);
  return texture(c);
}
