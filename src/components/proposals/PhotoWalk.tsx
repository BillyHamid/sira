"use client";

import { useEffect, useRef, useState } from "react";
import { chapterIn, chapterIntro, chapterOut, gsap, ScrollTrigger, smooth } from "./chapters";
import { PhotoCard, type PhotoChapter } from "./PhotoCard";
import { depthGrid, ROOMS } from "./photoDepth";
import { adaptiveQuality } from "./threeKit";

// Proposition J — « Entrez dans la photo » : chaque photo des locaux est une pièce en relief
// (photoDepth.ts). La caméra y avance vraiment, puis traverse une ouverture (le cube du logo, l'écran,
// la baie vitrée) où l'on aperçoit déjà la pièce suivante. Un seul mouvement, sans coupure.

const CHAPTERS: PhotoChapter[] = [
  { tag: "Accueil", title: "Entrez, c'est ouvert.", text: "Faites défiler : vous avancez dans nos locaux." },
  { tag: "Salle de formation", title: "Prenez place.", text: "Une grande table, un écran, un paperboard. Tout est prêt pour votre groupe." },
  { tag: "Espace café", title: "Soufflez un peu.", text: "Les meilleures idées arrivent souvent pendant la pause." },
  { tag: "Salon", title: "Installez-vous.", text: "Il ne manque plus que vous.", cta: true },
];

const VERTEX = `
attribute float inv; uniform vec2 foe, center, scale, pan; uniform vec3 place; uniform float go; varying vec3 vT;
void main() {
  float z = 1. / inv, w = z - go; vec2 p = position.xy;
  vec2 q = foe * w + (p - foe) * z + pan * (1. - w); // position dans l'image, multipliée par w
  vec2 ndc = (q - center * w) * scale;
  vT = vec3(p / vec2(1500., 1000.), 1.) * z; // texture projetée depuis l'appareil photo d'origine
  gl_Position = vec4(ndc * place.z + place.xy * w, w - .04, w);
}`;
const FRAGMENT = `
precision highp float; uniform sampler2D map; uniform vec2 door[6]; uniform int sides; uniform float open, light; varying vec3 vT;
void main() {
  vec2 uv = vT.xy / vT.z, p = uv * vec2(1500., 1000.); vec3 color = texture2D(map, vec2(uv.x, 1. - uv.y)).rgb * light; float hole = 0., rim = 0.;
  if (sides > 0 && open > 0.) {
    float d = 1e4; for (int i = 0; i < 6; i++) { if (i >= sides) break; vec2 a = door[i], b = i + 1 == sides ? door[0] : door[i + 1], e = normalize(b - a); d = min(d, e.x * (p.y - a.y) - e.y * (p.x - a.x)); }
    float s = fwidth(d); hole = smoothstep(-s, s, d) * open; rim = exp(-abs(d) / 2.6) * open;
  }
  color = mix(color, vec3(.85, .96, 1.), rim); float alpha = max(1. - hole, rim * .9);
  gl_FragColor = vec4(color * alpha, alpha);
}`;

export function PhotoWalk() {
  const stageRef = useRef<HTMLDivElement>(null);
  const hostRef = useRef<HTMLDivElement>(null);
  const goRef = useRef<(i: number) => void>(() => {});
  const [room, setRoom] = useState(0);

  useEffect(() => {
    const stage = stageRef.current, host = hostRef.current;
    if (!stage || !host) return;
    let disposed = false, stop = () => {};
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const walk = [0, 0, 0, 0]; // avancée dans chaque pièce (0 → 1)
    const state = { a: 0, b: 0, c: 0, d: 0 };
    const keys = ["a", "b", "c", "d"] as const;

    const context = gsap.context(() => {
      const chapters = gsap.utils.toArray<HTMLElement>("[data-chapter]", stage);
      if (!reduced) chapterIntro(chapters[0], .3);
      const tl = gsap.timeline({ scrollTrigger: { trigger: stage, start: "top top", end: "bottom bottom", scrub: reduced ? true : .9 } });
      const LENGTH = 3.2;
      for (let i = 0; i < 3; i++) {
        const at = i * LENGTH;
        tl.to(state, { [keys[i]]: 1, duration: 2.3, ease: "sine.inOut" }, at + .75);
        chapterOut(tl, chapters[i], at + .85);
        chapterIn(tl, chapters[i + 1], at + 2.75);
      }
      tl.to(state, { d: 1, duration: 1.6, ease: "sine.out" }, 3 * LENGTH - .1);
      goRef.current = (i) => {
        const trigger = tl.scrollTrigger!; const t = i === 0 ? 0 : (i * LENGTH + .35) / tl.duration();
        window.scrollTo({ top: trigger.start + (trigger.end - trigger.start) * t, behavior: reduced ? "auto" : "smooth" });
      };
    }, stage);

    async function initialize() {
      const load = (src: string) => new Promise<HTMLImageElement>((resolve, reject) => { const image = new Image(); image.onload = () => resolve(image); image.onerror = () => reject(new Error(src)); image.src = src; });
      const [THREE, ...images] = await Promise.all([import("three"), ...ROOMS.flatMap((r) => [load(`${r.src}-fond.webp`), load(`${r.src}-objets.webp`)])]);
      if (disposed) return;
      const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: "high-performance" });
      renderer.setClearColor(0xdff2ff, 1); renderer.autoClear = false; host!.appendChild(renderer.domElement);
      const quality = adaptiveQuality(renderer, 1.5, () => {}); const camera = new THREE.Camera();

      const COLS = 120, ROWS = 80, index: number[] = [], position: number[] = [];
      for (let r = 0; r <= ROWS; r++) for (let c = 0; c <= COLS; c++) position.push((c / COLS) * 1500, (r / ROWS) * 1000, 0);
      for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) { const a = r * (COLS + 1) + c, b = a + COLS + 1; index.push(a, b, a + 1, a + 1, b, b + 1); }
      const views = ROOMS.map((r, i) => {
        const [texture, cutouts] = [images[i * 2], images[i * 2 + 1]].map((image) => { const t = new THREE.Texture(image); t.anisotropy = 8; t.needsUpdate = true; renderer.initTexture(t); return t; });
        const geometry = new THREE.BufferGeometry(); geometry.setIndex(index); geometry.setAttribute("position", new THREE.Float32BufferAttribute(position, 3)); geometry.setAttribute("inv", new THREE.BufferAttribute(depthGrid(r, COLS, ROWS), 1));
        const uniforms = {
          map: { value: texture }, foe: { value: new THREE.Vector2(...r.foe) }, center: { value: new THREE.Vector2() }, scale: { value: new THREE.Vector2() }, pan: { value: new THREE.Vector2() }, place: { value: new THREE.Vector3(0, 0, 1) },
          go: { value: 0 }, open: { value: 0 }, light: { value: 1 }, sides: { value: r.portal.length }, door: { value: Array.from({ length: 6 }, (_, k) => new THREE.Vector2(...(r.portal[k] ?? [0, 0]))) },
        };
        const options = { vertexShader: VERTEX, fragmentShader: FRAGMENT, side: THREE.DoubleSide, transparent: true, premultipliedAlpha: true };
        const material = new THREE.ShaderMaterial({ ...options, uniforms }), solid = new THREE.ShaderMaterial({ ...options, uniforms: { ...uniforms, map: { value: cutouts }, sides: { value: 0 } } }); // les objets ne sont pas percés
        const scene = new THREE.Scene(), shell = new THREE.Mesh(geometry, material); shell.frustumCulled = false; shell.renderOrder = 1; scene.add(shell);
        const spots: number[] = [], depths: number[] = []; // objets : un contour triangulé, plan donc exact
        for (const thing of r.things) {
          const outline = thing.shape.map(([x, y]) => new THREE.Vector2(x, y)); if (THREE.ShapeUtils.isClockWise(outline)) outline.reverse();
          for (const face of THREE.ShapeUtils.triangulateShape(outline, [])) for (const k of face) { const { x, y } = outline[k]; spots.push(x, y, 0); depths.push(Math.min(6, thing.inv(x, y))); }
        }
        const objects = new THREE.BufferGeometry(); objects.setAttribute("position", new THREE.Float32BufferAttribute(spots, 3)); objects.setAttribute("inv", new THREE.Float32BufferAttribute(depths, 1));
        const props = new THREE.Mesh(objects, solid); props.frustumCulled = false; props.renderOrder = 0; scene.add(props);
        return { scene, uniforms, dispose: () => { geometry.dispose(); objects.dispose(); material.dispose(); solid.dispose(); texture.dispose(); cutouts.dispose(); } };
      });

      let w = 1, h = 1; const resize = () => { w = host!.clientWidth; h = host!.clientHeight; renderer.setSize(w, h); };
      resize(); const sizer = new ResizeObserver(resize); sizer.observe(host!);
      let px = 0, py = 0, cx = 0, cy = 0, frame = 0, visible = true, shown = 0;
      const move = (e: PointerEvent) => { if (e.pointerType !== "mouse" || reduced) return; px = (e.clientX / window.innerWidth) * 2 - 1; py = (e.clientY / window.innerHeight) * 2 - 1; };
      stage!.addEventListener("pointermove", move);

      // Place une pièce à l'écran. `progress` : avancée ; `place` : où l'incruster quand on la voit de loin.
      const setup = (i: number, progress: number, at: { x: number; y: number; r: number }) => {
        const r = ROOMS[i], { uniforms: u } = views[i]; const S = Math.max(w / 1500, h / 1000) * 1.06, last = i === views.length - 1;
        const halfW = w / 2 / S, halfH = h / 2 / S; const keep = (v: number, half: number, size: number) => Math.min(size - half, Math.max(half, v));
        const x0 = keep(r.focus[0], halfW, 1500), y0 = keep(r.focus[1], halfH, 1000);
        let zoom = 1.34;
        if (!last) { // grossissement nécessaire pour que l'ouverture dépasse les quatre coins de l'écran
          zoom = 1;
          r.portal.forEach((a, k) => { const b = r.portal[(k + 1) % r.portal.length], l = Math.hypot(b[0] - a[0], b[1] - a[1]), nx = (b[1] - a[1]) / l, ny = -(b[0] - a[0]) / l; const reach = nx * (a[0] - r.foe[0]) + ny * (a[1] - r.foe[1]); zoom = Math.max(zoom, (Math.abs(nx) * halfW + Math.abs(ny) * halfH) / reach); });
          zoom *= 1.06;
        }
        const m = Math.pow(zoom, progress), pan = last ? 0 : smooth(.12, .7, progress);
        const x = x0 + (r.foe[0] - x0) * pan, y = y0 + (r.foe[1] - y0) * pan;
        u.center.value.set(x, y); u.scale.value.set((2 * S) / w, (-2 * S) / h); u.go.value = (1 - 1 / m) / r.portalInv;
        const sway = 1 - smooth(.3, .8, progress); u.pan.value.set(-cx * 26 * sway, -cy * 14 * sway);
        u.place.value.set(at.x, at.y, at.r); u.open.value = last ? 0 : smooth(.02, .16, progress);
        const xs = r.portal.map((p) => p[0]), ys = r.portal.map((p) => p[1]); // emprise de l'ouverture à l'écran
        return last ? { x: 0, y: 0, r: 1 } : { x: ((r.foe[0] - x) * 2 * S) / w, y: ((r.foe[1] - y) * -2 * S) / h, r: Math.min(1, Math.max(((Math.max(...xs) - Math.min(...xs)) * m * S) / w, ((Math.max(...ys) - Math.min(...ys)) * m * S) / h) * 1.03) };
      };

      const draw = (now: number) => {
        frame = requestAnimationFrame(draw); if (!visible || document.hidden) return;
        cx += (px - cx) * .05; cy += (py - cy) * .05; keys.forEach((k, i) => { walk[i] = state[k]; });
        const i = walk[0] < .9995 ? 0 : walk[1] < .9995 ? 1 : walk[2] < .9995 ? 2 : 3;
        const door = setup(i, walk[i], { x: 0, y: 0, r: 1 });
        quality(now); // avant le dessin : changer la résolution vide le canvas
        renderer.clear();
        if (i < 3 && walk[i] > .01) { setup(i + 1, walk[i + 1], door); renderer.render(views[i + 1].scene, camera); renderer.clearDepth(); }
        renderer.render(views[i].scene, camera);
        const here = i < 3 && walk[i] > .6 ? i + 1 : i; if (here !== shown) { shown = here; setRoom(here); }
      };
      const watcher = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; }); watcher.observe(host!);
      frame = requestAnimationFrame(draw); host!.dataset.scene = "webgl"; host!.style.backgroundImage = "none"; ScrollTrigger.refresh();
      stop = () => { cancelAnimationFrame(frame); watcher.disconnect(); sizer.disconnect(); stage!.removeEventListener("pointermove", move); views.forEach((v) => v.dispose()); renderer.dispose(); renderer.domElement.remove(); };
    }
    initialize().catch((error) => { console.error("[PhotoWalk]", error); if (!disposed) host.dataset.scene = "fallback"; });
    return () => { disposed = true; stop(); context.revert(); };
  }, []);

  return (
    <div ref={stageRef} className="relative h-[1150vh]">
      <div data-sky="" className="sticky top-0 h-[100svh] overflow-hidden bg-[#dff2ff]">
        <div ref={hostRef} role="img" aria-label="Visite des locaux de Box.academy : accueil, salle de formation, espace café et salon" className="absolute inset-0 bg-[url(/locaux/accueil.webp)] bg-cover bg-center" />
        {CHAPTERS.map((c, i) => <PhotoCard key={c.tag} chapter={c} first={i === 0} />)}
        <nav aria-label="Pièces" className="absolute inset-x-0 bottom-5 flex justify-center gap-1.5 px-4 sm:inset-x-auto sm:bottom-auto sm:right-8 sm:top-1/2 sm:-translate-y-1/2 sm:flex-col sm:items-end">
          {ROOMS.map((r, i) => (
            <button key={r.id} type="button" onClick={() => goRef.current(i)} aria-current={room === i ? "true" : undefined} className={`cursor-pointer rounded-full px-3.5 py-2 text-xs font-semibold shadow-md transition sm:text-sm ${room === i ? "bg-brand-600 text-white" : "bg-white/90 text-[#0c2a45] hover:bg-white"}`}>{r.name === "Salle de formation" ? "Salle" : r.name === "Espace café" ? "Café" : r.name}</button>
          ))}
        </nav>
      </div>
    </div>
  );
}
