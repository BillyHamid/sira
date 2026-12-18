import { hash } from "./chapters";

// Images du mur de cubes (proposition F), dessinées au format exact de l'écran : la photo, puis trois
// illustrations plein écran. Le sujet est à droite (en haut sur mobile) pour laisser la place au texte.

type G = CanvasRenderingContext2D;
export type Panel = (g: G, w: number, h: number) => void;

const star = (g: G, x: number, y: number, r: number, turn = 0, inner = .5) => { g.beginPath(); for (let i = 0; i < 10; i++) { const a = (i * Math.PI) / 5 - Math.PI / 2 + turn, q = i % 2 ? r * inner : r; g.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); } g.closePath(); };
const round = (g: G, x: number, y: number, w: number, h: number, r: number, color: string) => { g.fillStyle = color; g.beginPath(); g.roundRect(x, y, w, h, r); g.fill(); };
const rays = (g: G, x: number, y: number, w: number, h: number, color: string, count = 18) => { g.fillStyle = color; const R = Math.hypot(w, h) * 1.2; for (let i = 0; i < count; i++) { const a = (i / count) * Math.PI * 2; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * R, y + Math.sin(a) * R); g.lineTo(x + Math.cos(a + Math.PI / count) * R, y + Math.sin(a + Math.PI / count) * R); g.fill(); } };
const focus = (w: number, h: number) => (w > h ? { x: w * .71, y: h * .52, u: Math.min(h, w * .56) } : { x: w * .5, y: h * .36, u: Math.min(w * .98, h * .52) });
const confetti = (g: G, w: number, h: number, colors: string[], seed: number, n = 46) => { for (let i = 0; i < n; i++) { const s = Math.min(w, h) * (.008 + hash(i + seed) * .014), cx = hash(i + seed + 50), cy = hash(i + seed + 90); if (w > h ? cx < .47 && cy > .2 && cy < .82 : cy > .55) continue; /* zone du texte */ g.save(); g.translate(cx * w, cy * h); g.rotate(hash(i + seed + 130) * 6); round(g, -s, -s, s * 2, s * 2, s * .4, colors[i % colors.length]); g.restore(); } };

export const photoPanel = (image: HTMLImageElement): Panel => (g, w, h) => {
  const scale = Math.max(w / image.width, h / image.height), iw = image.width * scale, ih = image.height * scale;
  g.filter = "brightness(1.12) saturate(1.12)"; g.drawImage(image, (w - iw) / 2, (h - ih) * .4, iw, ih); g.filter = "none";
};

export const reviewPanel: Panel = (g, w, h) => {
  const { x, y, u } = focus(w, h);
  g.fillStyle = "#ffd23f"; g.fillRect(0, 0, w, h); rays(g, x, y, w, h, "#ffdc66");
  confetti(g, w, h, ["#ffffff", "#ff7d6b", "#1c9ce5"], 11, 26);
  g.lineJoin = "round"; g.save(); g.translate(u * .02, u * .035); star(g, x, y, u * .43, .08); g.fillStyle = g.strokeStyle = "#f09a00"; g.lineWidth = u * .07; g.fill(); g.stroke(); g.restore();
  star(g, x, y, u * .43, .08); g.fillStyle = g.strokeStyle = "#ffffff"; g.fill(); g.stroke();
  g.fillStyle = "#0c2a45"; for (const s of [-1, 1]) { g.beginPath(); g.ellipse(x + s * u * .085, y - u * .03, u * .022, u * .036, 0, 0, 7); g.fill(); }
  g.strokeStyle = "#0c2a45"; g.lineWidth = u * .02; g.lineCap = "round"; g.beginPath(); g.arc(x, y + u * .035, u * .075, .25, Math.PI - .25); g.stroke();
  g.fillStyle = "#ffb4a8"; for (const s of [-1, 1]) { g.beginPath(); g.arc(x + s * u * .15, y + u * .045, u * .03, 0, 7); g.fill(); }
  ([[-.47, -.3, .085, "#ff7d6b"], [.45, -.34, .11, "#1c9ce5"], [.47, .33, .075, "#ff7d6b"], [-.44, .34, .1, "#ffffff"]] as const).forEach(([dx, dy, r, color], i) => { star(g, x + dx * u, y + dy * u, r * u, i * .5); g.fillStyle = color; g.fill(); });
};

export const quizPanel: Panel = (g, w, h) => {
  const { x, y, u } = focus(w, h);
  g.fillStyle = "#0f70b0"; g.fillRect(0, 0, w, h); rays(g, x, y + u * .4, w, h, "#147abf", 14);
  confetti(g, w, h, ["#ffffff", "#ffd23f", "#8fe3cf", "#ff9d8f"], 211, 54);
  const floor = y + u * .46, bar = u * .23;
  ([[-1.08, .4, "#8fe3cf", "2", "#34c9a1"], [0, .58, "#ffd23f", "1", "#ffb300"], [1.08, .28, "#ff9d8f", "3", "#ff6b5a"]] as const).forEach(([dx, height, color, label, shade], i) => {
    const bx = x + dx * bar - bar / 2, top = floor - height * u; round(g, bx, top, bar, height * u + h, bar * .16, color); round(g, bx + bar * .78, top, bar * .22, height * u + h, bar * .1, shade);
    g.fillStyle = "#0c2a45"; g.font = `800 ${bar * .62}px ${g.canvas.dataset.font}`; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(label, bx + bar * .4, top + bar * .48);
    const r = bar * .36, cy = top - r * 1.05, skin = ["#8a5836", "#6e4328", "#a56b43"][i]; // joueur
    g.fillStyle = ["#2b1a14", "#2b1a14", "#ffffff"][i]; g.beginPath(); g.arc(x + dx * bar, cy - r * .2, r * 1.14, 0, 7); g.fill(); g.fillStyle = skin; g.beginPath(); g.arc(x + dx * bar, cy + r * .06, r * .95, 0, 7); g.fill();
    g.fillStyle = "#0c2a45"; for (const s of [-1, 1]) { g.beginPath(); g.arc(x + dx * bar + s * r * .34, cy + r * .02, r * .1, 0, 7); g.fill(); } g.strokeStyle = "#ffffff"; g.lineCap = "round"; g.lineWidth = r * .14; g.beginPath(); g.arc(x + dx * bar, cy + r * .26, r * .34, .3, Math.PI - .3); g.stroke();
  });
  if (h > w) { g.fillStyle = "#0f70b0"; g.fillRect(0, floor, w, h - floor); round(g, x - u * .44, floor - u * .02, u * .88, u * .05, u * .025, "#ffffff"); } // portrait : le texte est sous le podium
  const cy = floor - .58 * u - bar * .95; g.fillStyle = "#ffd23f"; g.beginPath(); g.moveTo(x - bar * .3, cy); g.lineTo(x - bar * .34, cy - bar * .34); g.lineTo(x - bar * .14, cy - bar * .16); g.lineTo(x, cy - bar * .42); g.lineTo(x + bar * .14, cy - bar * .16); g.lineTo(x + bar * .34, cy - bar * .34); g.lineTo(x + bar * .3, cy); g.fill();
};

export const diplomaPanel: Panel = (g, w, h) => {
  const { x, y, u } = focus(w, h); const font = g.canvas.dataset.font;
  g.fillStyle = "#7ee0c3"; g.fillRect(0, 0, w, h); rays(g, x, y, w, h, "#90e6cd", 16); confetti(g, w, h, ["#ffffff", "#ffd23f", "#1c9ce5", "#ff7d6b"], 421, 40);
  const W = u * .94, H = W * .7; g.save(); g.translate(x, y); g.rotate(-.07);
  round(g, -W / 2 + u * .03, -H / 2 + u * .045, W, H, u * .03, "#46c7a4"); round(g, -W / 2, -H / 2, W, H, u * .03, "#ffffff"); g.strokeStyle = "#1c9ce5"; g.lineWidth = u * .012; g.beginPath(); g.roundRect(-W / 2 + u * .035, -H / 2 + u * .035, W - u * .07, H - u * .07, u * .02); g.stroke();
  g.textAlign = "center"; g.textBaseline = "middle"; g.fillStyle = "#1283c8"; g.font = `800 ${u * .095}px ${font}`; g.fillText("ATTESTATION", 0, -H * .25);
  g.fillStyle = "#54708a"; g.font = `500 ${u * .036}px ${font}`; g.fillText("de formation, décernée à", 0, -H * .1); g.fillStyle = "#0c2a45"; g.font = `800 ${u * .085}px ${font}`; g.fillText("Vous", 0, H * .06); g.fillStyle = "#cfe0ec"; g.fillRect(-W * .28, H * .15, W * .56, u * .007);
  round(g, -W * .4, H * .27, W * .34, u * .014, u * .007, "#dbe7f0"); round(g, -W * .4, H * .33, W * .26, u * .014, u * .007, "#dbe7f0");
  const sx = W * .31, sy = H * .29; g.fillStyle = "#1c9ce5"; for (const s of [-1, 1]) { g.save(); g.translate(sx, sy); g.rotate(s * .28); g.fillRect(-u * .035, 0, u * .07, u * .2); g.restore(); }
  g.fillStyle = "#ffb300"; for (let i = 0; i < 14; i++) { const a = (i / 14) * Math.PI * 2; g.beginPath(); g.arc(sx + Math.cos(a) * u * .105, sy + Math.sin(a) * u * .105, u * .027, 0, 7); g.fill(); } g.beginPath(); g.arc(sx, sy, u * .11, 0, 7); g.fill(); g.beginPath(); g.arc(sx, sy, u * .088, 0, 7); g.fillStyle = "#ffd23f"; g.fill(); g.strokeStyle = "#ffffff"; g.lineWidth = u * .022; g.lineCap = g.lineJoin = "round"; g.beginPath(); g.moveTo(sx - u * .04, sy); g.lineTo(sx - u * .01, sy + u * .032); g.lineTo(sx + u * .045, sy - u * .035); g.stroke(); g.restore();
};
