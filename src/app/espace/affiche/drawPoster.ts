// Dessin de l'affiche : une carte cadeau détachable posée sur un mur de cubes.
export type PosterItem = { id: string; titre: string; year: number; certified: boolean; success: number | null };

// `faces` : teintes [dessus, gauche, droite] des cubes du fond ; `accent` : cubes mis en avant.
export const THEMES = {
  bleu: { label: "Bleu", bg: "#1283c8", faces: ["#2a98dc", "#1283c8", "#0e72af"], accent: ["#ffe38a", "#ffc93c", "#e0a100"], ink: "#1069a3" },
  nuit: { label: "Nuit", bg: "#0c2a45", faces: ["#17446b", "#0f3454", "#0c2a45"], accent: ["#7cc4ef", "#1c9ce5", "#1069a3"], ink: "#0c2a45" },
  soleil: { label: "Soleil", bg: "#ffc93c", faces: ["#ffdc7a", "#ffc93c", "#f5b81f"], accent: ["#ffffff", "#bfe4fb", "#1c9ce5"], ink: "#1069a3" },
} as const;
export type ThemeId = keyof typeof THEMES;

type Ctx = CanvasRenderingContext2D;
type Options = { w: number; h: number; item: PosterItem; name: string; level: string; theme: ThemeId; photo: ImageBitmap | null; family: string; qr: HTMLCanvasElement | null };
const NAVY = "#0c2a45", YELLOW = "#ffc93c";
const K = Math.sqrt(3) / 2;

function path(ctx: Ctx, points: number[][]) {
  ctx.beginPath();
  points.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
  ctx.closePath();
}
const hexagon = (x: number, y: number, r: number) => [[x, y - r], [x + K * r, y - r / 2], [x + K * r, y + r / 2], [x, y + r], [x - K * r, y + r / 2], [x - K * r, y - r / 2]];

function cube(ctx: Ctx, x: number, y: number, r: number, faces: readonly string[]) {
  const [a, b, c, d, e, f] = hexagon(x, y, r), o = [x, y];
  [[a, b, o, f], [f, o, d, e], [b, c, d, o]].forEach((face, i) => { path(ctx, face); ctx.fillStyle = ctx.strokeStyle = faces[i]; ctx.fill(); ctx.lineWidth = 1; ctx.stroke(); });
}

// Retour à la ligne, en réduisant la taille jusqu'à tenir dans `max` lignes.
function fit(ctx: Ctx, text: string, weight: number, family: string, width: number, max: number, from: number, min: number) {
  for (let size = from; ; size -= 2) {
    ctx.font = `${weight} ${size}px ${family}`;
    const lines: string[] = [];
    for (const word of text.split(/\s+/)) {
      const last = lines.at(-1);
      if (last !== undefined && ctx.measureText(`${last} ${word}`).width <= width) lines[lines.length - 1] = `${last} ${word}`;
      else lines.push(word);
    }
    if (lines.length <= max && lines.every((l) => ctx.measureText(l).width <= width)) return { size, lines };
    if (size <= min) {
      const kept = lines.slice(0, max);
      if (lines.length > max) kept[max - 1] += "…";
      return { size, lines: kept };
    }
  }
}

export function drawPoster(ctx: Ctx, { w, h, item, name, level, theme: id, photo, family, qr }: Options) {
  const theme = THEMES[id];
  ctx.clearRect(0, 0, w, h);
  ctx.textBaseline = "alphabetic";

  // Mur de cubes ; quelques-uns ressortent, toujours aux mêmes endroits.
  ctx.fillStyle = theme.bg;
  ctx.fillRect(0, 0, w, h);
  const r = 72, dx = 2 * K * r, dy = 1.5 * r;
  for (let row = -1; row * dy < h + r; row++) for (let col = -1; col * dx < w + dx; col++) {
    const pick = ((row + 2) * 7 + (col + 2) * 5 + (row + 2) * (col + 2) * 3) % 11;
    cube(ctx, col * dx + (row % 2 ? dx / 2 : 0), row * dy, r, pick === 0 ? theme.accent : theme.faces);
  }

  // Carte avec ses deux encoches
  const x = 76, cw = w - 2 * x, ch = 1170, y = (h - ch) / 2, cut = y + 862, notch = 32, rad = 52;
  ctx.beginPath();
  ctx.moveTo(x + rad, y);
  ctx.arcTo(x + cw, y, x + cw, y + ch, rad);
  ctx.lineTo(x + cw, cut - notch);
  ctx.arc(x + cw, cut, notch, -Math.PI / 2, Math.PI / 2, true);
  ctx.arcTo(x + cw, y + ch, x, y + ch, rad);
  ctx.arcTo(x, y + ch, x, y, rad);
  ctx.lineTo(x, cut + notch);
  ctx.arc(x, cut, notch, Math.PI / 2, -Math.PI / 2, true);
  ctx.arcTo(x, y, x + cw, y, rad);
  ctx.closePath();
  ctx.save();
  ctx.shadowColor = "rgba(6,20,36,.45)"; ctx.shadowBlur = 70; ctx.shadowOffsetY = 34;
  ctx.fillStyle = "#fff"; ctx.fill();
  ctx.restore();

  // Logo et année
  const lx = x + 84, ly = y + 86;
  ctx.strokeStyle = NAVY; ctx.lineWidth = 5; ctx.lineJoin = "round"; ctx.lineCap = "round";
  path(ctx, hexagon(lx, ly, 27)); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(lx - K * 27, ly - 13.5); ctx.lineTo(lx, ly); ctx.lineTo(lx + K * 27, ly - 13.5); ctx.moveTo(lx, ly); ctx.lineTo(lx, ly + 27); ctx.stroke();
  ctx.strokeStyle = "#1c9ce5";
  ctx.beginPath(); ctx.moveTo(lx - K * 27, ly - 13.5); ctx.lineTo(lx, ly - 27); ctx.lineTo(lx + K * 27, ly - 13.5); ctx.stroke();
  ctx.lineCap = "butt";
  ctx.fillStyle = NAVY; ctx.textAlign = "left"; ctx.font = `600 38px ${family}`;
  ctx.fillText("Box.academy", lx + 40, ly + 13);
  ctx.textAlign = "right"; ctx.font = `800 38px ${family}`;
  ctx.fillText(String(item.year), x + cw - 60, ly + 13);

  // Portrait dans l'hexagone du logo, ou initiales
  const px = w / 2, py = y + 326, pr = 184;
  path(ctx, hexagon(px + 20, py + 24, pr)); ctx.fillStyle = YELLOW; ctx.fill();
  ctx.save();
  path(ctx, hexagon(px, py, pr)); ctx.fillStyle = theme.ink; ctx.fill(); ctx.clip();
  if (photo) {
    const scale = Math.max((2 * K * pr) / photo.width, (2 * pr) / photo.height), pw = photo.width * scale, ph = photo.height * scale;
    // Cadrage un peu plus haut que le centre : c'est là que se trouve le visage.
    ctx.drawImage(photo, px - pw / 2, py - pr - (ph - 2 * pr) * .3, pw, ph);
  } else {
    ctx.fillStyle = "#fff"; ctx.textAlign = "center"; ctx.font = `800 148px ${family}`;
    ctx.fillText(name.split(/\s+/).map((n) => n[0]).join("").slice(0, 2).toUpperCase(), px, py + 52);
  }
  ctx.restore();
  // Sceau
  const sx = px + 142, sy = py + 112;
  path(ctx, hexagon(sx, sy, 62)); ctx.fillStyle = "#fff"; ctx.fill();
  path(ctx, hexagon(sx, sy, 52)); ctx.fillStyle = NAVY; ctx.fill();
  ctx.beginPath(); ctx.moveTo(sx - 21, sy + 2); ctx.lineTo(sx - 5, sy + 18); ctx.lineTo(sx + 23, sy - 15);
  ctx.strokeStyle = YELLOW; ctx.lineWidth = 10; ctx.lineCap = "round"; ctx.stroke(); ctx.lineCap = "butt";

  // Textes, centrés ensemble entre le portrait et le pointillé
  const tw = cw - 130, zone = py + pr + 24;
  const who = fit(ctx, name, 800, family, tw, 2, 84, 48), what = fit(ctx, item.titre, 600, family, tw, 2, 40, 28);
  const height = 38 + who.lines.length * who.size * 1.04 + 18 + what.lines.length * what.size * 1.25;
  let ty = zone + Math.max(0, (cut - 30 - zone - height) / 2) + 34;
  ctx.textAlign = "center";
  ctx.font = `800 38px ${family}`; ctx.fillStyle = "#1069a3";
  ctx.fillText(item.certified ? "Certification obtenue" : "IT Masterclass terminée", px, ty);
  ctx.font = `800 ${who.size}px ${family}`; ctx.fillStyle = NAVY; ctx.letterSpacing = "-3px";
  for (const line of who.lines) { ty += who.size * 1.04; ctx.fillText(line, px, ty); }
  ctx.letterSpacing = "0px"; ctx.font = `600 ${what.size}px ${family}`; ctx.fillStyle = "#40566b"; ty += 18;
  for (const line of what.lines) { ty += what.size * 1.25; ctx.fillText(line, px, ty); }

  // Talon détachable
  ctx.setLineDash([1, 18]); ctx.lineCap = "round"; ctx.lineWidth = 7; ctx.strokeStyle = "#b9c9d6";
  ctx.beginPath(); ctx.moveTo(x + notch + 26, cut); ctx.lineTo(x + cw - notch - 26, cut); ctx.stroke();
  ctx.setLineDash([]); ctx.lineCap = "butt";
  const qs = 200, qx = x + cw - 56 - qs, qy = cut + (ch - 862 - qs) / 2, left = x + 60;
  if (qr) ctx.drawImage(qr, qx, qy, qs, qs);
  ctx.textAlign = "left"; ctx.fillStyle = NAVY;
  ctx.font = `800 54px ${family}`; ctx.letterSpacing = "-1.5px";
  ctx.fillText(item.success !== null ? `${item.success} % au quiz` : `Niveau ${level}`, left, qy + 62);
  ctx.letterSpacing = "0px";
  ctx.font = `600 32px ${family}`; ctx.fillStyle = "#40566b";
  ctx.fillText(item.success !== null ? `Membre ${level} de Box.academy` : "Membre de Box.academy", left, qy + 112);
  ctx.fillStyle = "#1069a3"; ctx.fillText("Et vous ? Scannez pour vous former.", left, qy + 180);
}
