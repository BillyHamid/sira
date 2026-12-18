import { hash } from "./chapters";

// Sculptures en cubes de la proposition E. Chaque forme est une fonction « ce point est-il dans la
// matière, et de quelle couleur ? ». On la découpe en petits cubes et on ne garde que la surface.

type Inside = (x: number, y: number, z: number) => number | null;
export interface Shape { positions: Float32Array; colors: Float32Array; scales: Float32Array; step: number }

const AZUR = 0x1c9ce5, DEEP = 0x1283c8, SKY = 0x8fd2f8, WHITE = 0xffffff, SUN = 0xffc93c, AMBER = 0xffab1f, CORAL = 0xff7d6b, MINT = 0x5fd9b5;

function voxelize(inside: Inside, size: [number, number, number], step: number) {
  const [w, h, d] = size; const out: number[][] = [];
  const nx = Math.ceil(w / step / 2), ny = Math.ceil(h / step / 2), nz = Math.ceil(d / step / 2);
  for (let i = -nx; i <= nx; i++) for (let j = -ny; j <= ny; j++) for (let k = -nz; k <= nz; k++) {
    const x = i * step, y = j * step, z = k * step;
    const color = inside(x, y, z);
    if (color === null) continue;
    const hidden = inside(x + step, y, z) !== null && inside(x - step, y, z) !== null && inside(x, y + step, z) !== null
      && inside(x, y - step, z) !== null && inside(x, y, z + step) !== null && inside(x, y, z - step) !== null;
    if (!hidden) out.push([x, y, z, color]);
  }
  return out;
}

// Cherche la taille de cube la plus fine qui tient dans le nombre de cubes disponibles.
function build(inside: Inside, size: [number, number, number], count: number): Shape {
  let step = .5, best = voxelize(inside, size, step);
  for (let s = step * .95; s > .03; s *= .95) {
    const next = voxelize(inside, size, s);
    if (next.length > count * .95) break;
    best = next; step = s;
  }
  // Tri par hauteur puis angle : d'une forme à l'autre, les cubes voyagent en nappes et non en vrac.
  best.sort((a, b) => a[1] - b[1] || a[0] - b[0]);
  const positions = new Float32Array(count * 3), colors = new Float32Array(count * 3), scales = new Float32Array(count);
  const put = (i: number, color: number) => { colors[i * 3] = ((color >> 16) & 255) / 255; colors[i * 3 + 1] = ((color >> 8) & 255) / 255; colors[i * 3 + 2] = (color & 255) / 255; };
  const spare = count - best.length; const every = count / Math.max(1, spare);
  let used = 0, extra = 0;
  for (let i = 0; i < count; i++) {
    const isExtra = extra < spare && (i >= (extra + .5) * every || used >= best.length);
    if (isExtra) { // cubes en trop : poussière flottante autour de la sculpture
      const a = hash(i + 1) * 6.283, r = 3.6 + hash(i + 2) * 3.4;
      positions.set([Math.cos(a) * r, (hash(i + 3) - .5) * 7, Math.sin(a) * r * .6 - .5], i * 3);
      scales[i] = step * (.25 + hash(i + 4) * .5); put(i, [AZUR, SUN, CORAL, MINT, WHITE][Math.floor(hash(i + 5) * 5)]); extra++;
    } else {
      const v = best[used++]; positions.set([v[0], v[1], v[2]], i * 3); scales[i] = step * .93; put(i, v[3]);
    }
  }
  return { positions, colors, scales, step };
}

function wordMask(word: string, font: string) {
  const c = document.createElement("canvas"); c.width = 900; c.height = 360;
  const g = c.getContext("2d", { willReadFrequently: true })!;
  g.font = `800 340px ${font}`; g.textAlign = "center"; g.textBaseline = "alphabetic"; g.fillText(word, 450, 300);
  const data = g.getImageData(0, 0, 900, 360).data;
  let x0 = 900, x1 = 0, y0 = 360, y1 = 0;
  for (let y = 0; y < 360; y++) for (let x = 0; x < 900; x++) if (data[(y * 900 + x) * 4 + 3] > 128) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
  return { ratio: (x1 - x0) / (y1 - y0), at: (u: number, v: number) => u >= 0 && u <= 1 && v >= 0 && v <= 1 && data[(Math.round(y0 + v * (y1 - y0)) * 900 + Math.round(x0 + u * (x1 - x0))) * 4 + 3] > 128 };
}

const tint = (x: number, y: number, z: number, main: number, light: number, spark: number) => {
  const r = hash(Math.round(x * 50) * 3.1 + Math.round(y * 50) * 7.7 + Math.round(z * 50) * 13.3);
  return r < .1 ? spark : r < .3 ? light : main;
};

export function buildShapes(count: number, font: string): Shape[] {
  // 0 · BOX
  const mask = wordMask("BOX", font); const W = 7.6, H = W / mask.ratio;
  const box: Inside = (x, y, z) => Math.abs(z) <= .62 && mask.at(x / W + .5, .5 - y / H) ? tint(x, y, z, AZUR, SKY, WHITE) : null;

  // 1 · Étoile bombée
  const star: Inside = (x, y, z) => {
    const bulge = 1 - (z / .95) ** 2; if (bulge <= 0) return null;
    const a = Math.atan2(x, y), sector = Math.PI / 5; const m = Math.abs(((a % (2 * sector)) + 3 * sector) % (2 * sector) - sector);
    const R = 2.75, r = 1.32; // rayon au bord de l'étoile, pour l'angle m mesuré depuis une pointe
    const edge = (R * r * Math.sin(sector)) / (r * Math.sin(sector - m) + R * Math.sin(m));
    return Math.hypot(x, y) <= edge * Math.sqrt(bulge) ? tint(x, y, z, SUN, AMBER, WHITE) : null;
  };

  // 2 · Trophée (coupe creuse, anses, pied)
  const trophy: Inside = (x, y, z) => {
    const r = Math.hypot(x, z);
    if (y >= 0 && y <= 2.5) { const R = 1.0 + .75 * Math.sqrt(y / 2.5); if (r <= R && (r >= R - .34 || y < .4)) return y > 2.2 ? AMBER : tint(x, y, z, SUN, AMBER, WHITE); }
    if (Math.abs(z) <= .2) { const d = Math.hypot((Math.abs(x) - 1.72) / .85, (y - 1.35) / .8); if (Math.abs(x) > 1.4 && d <= 1 && d >= .62) return AMBER; }
    if (y < 0 && y >= -1.15 && r <= .3 + .35 * ((y + .575) / .575) ** 2) return AMBER;
    if (y < -1.15 && y >= -1.6 && r <= 1.05) return SUN;
    if (y < -1.6 && y >= -2.5 && Math.abs(x) <= 1.45 && Math.abs(z) <= 1.45) return tint(x, y, z, AZUR, DEEP, SKY);
    return null;
  };

  // 3 · Chapeau de diplômé (plateau incliné, calotte, pompon)
  const cap: Inside = (x, y0, z0) => {
    const c = Math.cos(.42), s = Math.sin(.42); const y = y0 * c + z0 * s, z = -y0 * s + z0 * c;
    if (y >= .55 && y <= .95 && Math.abs(x) + Math.abs(z) <= 3.1) return Math.abs(x) + Math.abs(z) > 2.82 ? SKY : tint(x, y, z, AZUR, DEEP, AZUR);
    if (y > .95 && y <= 1.2 && Math.hypot(x, z) <= .32) return SUN;
    if (y > .95 && y <= 1.12 && x >= 0 && x <= 2.5 && Math.abs(z - x * .12) <= .12) return SUN;
    if (x > 2.35 && x <= 2.62 && Math.abs(z - .3) <= .14 && y <= 1.12 && y >= -.75) return SUN;
    if (y < -.75 && y >= -1.65 && Math.hypot(x - 2.48, z - .3) <= .2 + (-.75 - y) * .16) return AMBER;
    if (y < .55 && y >= -1.1 && Math.hypot(x, z) <= 1.5 && Math.hypot(x, z) >= 1.1) return y < -.8 ? SUN : DEEP;
    return null;
  };

  // 4 · Océan de cubes (final)
  const ocean = (): Shape => {
    const aspect = 1.9, rows = Math.floor(Math.sqrt(count / aspect)), cols = Math.floor(count / rows), step = .4;
    const positions = new Float32Array(count * 3), colors = new Float32Array(count * 3), scales = new Float32Array(count);
    const palette = [AZUR, SKY, WHITE, AZUR, SKY, DEEP, SUN, MINT];
    for (let i = 0; i < count; i++) {
      const col = i % cols, row = Math.floor(i / cols);
      positions.set([(col - cols / 2) * step, -2.6, (row - rows * .62) * step], i * 3);
      const color = palette[Math.floor(hash(i + 31) ** 1.5 * palette.length)];
      colors.set([((color >> 16) & 255) / 255, ((color >> 8) & 255) / 255, (color & 255) / 255], i * 3);
      scales[i] = row < rows ? step * .94 : 0;
    }
    return { positions, colors, scales, step };
  };

  return [build(box, [7.8, H + .2, 1.4], count), build(star, [5.8, 5.8, 2], count), build(trophy, [5.6, 5.2, 3.6], count), build(cap, [6.4, 5, 6.4], count), ocean()];
}
