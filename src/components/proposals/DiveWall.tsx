"use client";

import Link from "next/link";
import { useEffect, useRef } from "react";
import { chapterIn, chapterIntro, chapterOut, clamp01, gsap, hash, ScrollTrigger, smooth } from "./chapters";
import { adaptiveQuality } from "./threeKit";
import { diplomaPanel, photoPanel, quizPanel, reviewPanel } from "./wallArt";

// Proposition F — « La traversée » : une feuille blanche percée du mot BOX laisse voir une photo ; on
// plonge à travers le X et la photo remplit l'écran. C'est un mur de cubes : leurs quatre faces
// portent quatre images, qu'une vague de rotations fait apparaître l'une après l'autre.

const CHAPTERS = [
  { tag: "", title: "La formation, vue de l'intérieur.", text: "Faites défiler pour entrer.", look: "sheet" },
  { tag: "Vous y êtes", title: "Une salle. Un groupe.", text: "Regardez bien : cette image est faite de cubes.", look: "photo" },
  { tag: "Évaluation", title: "Notez en quelques gestes.", text: "8 critères, un commentaire libre, 100 % anonyme.", look: "ink" },
  { tag: "Quiz", title: "Défiez toute la salle.", text: "Chacun répond en direct, le podium bouge à chaque question.", look: "light" },
  { tag: "Attestation", title: "Gardez la trace.", text: "Votre nom est inscrit automatiquement. Il ne reste qu'à télécharger.", look: "ink" },
  { tag: "À vous", title: "La porte est ouverte.", text: "", look: "end" },
] as const;

export function DiveWall() {
  const stageRef = useRef<HTMLDivElement>(null);
  const hostRef = useRef<HTMLDivElement>(null);
  const sheetRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const stage = stageRef.current, host = hostRef.current, sheet = sheetRef.current;
    if (!stage || !host || !sheet) return;
    let disposed = false, stop = () => {};
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const state = { dive: 0, face: 0, blow: 0 }; // plongée, image courante (0 → 3), envol final

    const context = gsap.context(() => {
      const chapters = gsap.utils.toArray<HTMLElement>("[data-chapter]", stage);
      if (!reduced) chapterIntro(chapters[0], .3);
      const tl = gsap.timeline({ scrollTrigger: { trigger: stage, start: "top top", end: "bottom bottom", scrub: reduced ? true : .8 } });
      chapterOut(tl, chapters[0], .15, .3);
      tl.to(state, { dive: 1, duration: 2, ease: "none" }, .1);
      chapterIn(tl, chapters[1], 1.9);
      for (let i = 1; i < 4; i++) {
        const at = 1.2 + i * 2;
        chapterOut(tl, chapters[i], at);
        tl.to(state, { face: i, duration: 1.4, ease: "none" }, at + .1);
        chapterIn(tl, chapters[i + 1], at + .95);
      }
      chapterOut(tl, chapters[4], 9.2);
      tl.to(state, { blow: 1, duration: 1.5, ease: "none" }, 9.3);
      chapterIn(tl, chapters[5], 10.1);
      tl.to({}, { duration: .5 });
    }, stage);

    // --- La feuille blanche percée : un canvas 2D, le mot y est découpé puis agrandi ---
    const g = sheet.getContext("2d")!; const font = getComputedStyle(document.body).fontFamily; let painted = -1;
    const paintSheet = () => {
      if (painted === state.dive) return; painted = state.dive;
      const ratio = Math.min(window.devicePixelRatio, 1.25), w = host.clientWidth, h = host.clientHeight;
      if (sheet.width !== Math.round(w * ratio) || sheet.height !== Math.round(h * ratio)) { sheet.width = Math.round(w * ratio); sheet.height = Math.round(h * ratio); }
      g.setTransform(ratio, 0, 0, ratio, 0, 0); g.clearRect(0, 0, w, h); if (state.dive >= 1) return;
      const fill = g.createLinearGradient(0, 0, w, h); fill.addColorStop(0, "#ffffff"); fill.addColorStop(1, "#dff2ff");
      g.globalCompositeOperation = "source-over"; g.globalAlpha = 1 - smooth(.9, 1, state.dive); g.fillStyle = fill; g.fillRect(0, 0, w, h); g.globalAlpha = 1;
      g.font = `900 100px ${font}`; g.textAlign = "left"; g.textBaseline = "alphabetic"; // mesuré en 100 px puis mis à l'échelle
      // Paysage : BOX sur une ligne. Portrait : une lettre par ligne. On vise toujours le centre du X.
      const cap = g.measureText("X").actualBoundingBoxAscent, widths = ["B", "O", "X"].map((c) => g.measureText(c).width), stacked = h > w, row = cap * 1.1;
      const total = stacked ? Math.max(...widths) : g.measureText("BOX").width, tall = stacked ? row * 2 + cap : cap, xCenter = stacked ? total / 2 : g.measureText("BO").width + widths[2] / 2, yCenter = tall - cap / 2;
      const size = Math.min((w * .86) / total, (h * (stacked ? .68 : .56)) / tall), end = (Math.hypot(w, h) * .62) / 8;
      const t = state.dive, scale = size * Math.pow(end / size, smooth(0, 1, t) * .35 + t * t * .65), aim = smooth(0, .55, t);
      g.globalCompositeOperation = "destination-out";
      g.translate(w / 2, h * (.43 + .07 * aim)); g.rotate(-.2 * smooth(.1, .9, t)); g.scale(scale, scale); g.translate(-(total / 2 + (xCenter - total / 2) * aim), -(tall / 2 + (yCenter - tall / 2) * aim));
      if (stacked) ["B", "O", "X"].forEach((c, i) => g.fillText(c, (total - widths[i]) / 2, cap + row * i)); else g.fillText("BOX", 0, cap);
      g.globalCompositeOperation = "source-over";
    };

    async function initialize() {
      const photo = new Image(); photo.src = "/formation-ambiance.jpg";
      const [THREE] = await Promise.all([import("three"), photo.decode(), document.fonts.ready]);
      if (disposed) return;
      const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: "high-performance" }); host!.appendChild(renderer.domElement);
      const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(38, 1, .1, 100);
      const distance = 12, viewH = 2 * distance * Math.tan(THREE.MathUtils.degToRad(19)); camera.position.z = distance;
      // Éclairage réglé pour que l'image de face garde ses vraies couleurs et s'ombre en pivotant.
      scene.add(new THREE.AmbientLight(0xffffff, Math.PI * .58)); const key = new THREE.DirectionalLight(0xffffff, Math.PI * .42); key.position.set(0, 0, 1); scene.add(key);
      const wall = new THREE.Group(); scene.add(wall);
      const quality = adaptiveQuality(renderer, 1.25, () => {});

      type Tile = { mesh: import("three").Mesh; x: number; y: number; delay: number; lift: number; seed: number };
      let tiles: Tile[] = [], depth = 1, texture: import("three").CanvasTexture | null = null, material: import("three").Material | null = null, edge: import("three").Material | null = null, builtFor = 0;
      const clear = () => { tiles.forEach((t) => t.mesh.geometry.dispose()); wall.clear(); texture?.dispose(); material?.dispose(); edge?.dispose(); tiles = []; };
      const build = () => {
        clear(); const aspect = host!.clientWidth / host!.clientHeight; builtFor = aspect;
        const W = viewH * aspect * 1.02, H = viewH * 1.02, rows = aspect > 1 ? 7 : 9, cols = Math.max(4, Math.round((W / H) * rows)); const tw = W / cols, th = H / rows; depth = th;
        // Les quatre images dans une seule texture (2 × 2).
        const pw = Math.round(aspect > 1 ? 1400 : 900 * aspect * 1.4), ph = Math.round(pw / aspect); const atlas = document.createElement("canvas"); atlas.width = pw * 2; atlas.height = ph * 2; atlas.dataset.font = font; const a = atlas.getContext("2d")!;
        [photoPanel(photo), reviewPanel, quizPanel, diplomaPanel].forEach((draw, i) => { a.save(); a.translate((i % 2) * pw, Math.floor(i / 2) * ph); a.beginPath(); a.rect(0, 0, pw, ph); a.clip(); draw(a, pw, ph); a.restore(); });
        texture = new THREE.CanvasTexture(atlas); texture.colorSpace = THREE.SRGBColorSpace; texture.anisotropy = 4; texture.generateMipmaps = false; texture.minFilter = THREE.LinearFilter;
        material = new THREE.MeshLambertMaterial({ map: texture }); edge = new THREE.MeshLambertMaterial({ color: 0xe8f5ff });
        for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
          const position: number[] = [], normal: number[] = [], uv: number[] = [], index: number[] = []; const x = tw / 2, y = th / 2;
          for (let k = 0; k < 4; k++) { // face k : celle qui se présente après k quarts de tour
            const cos = Math.cos((k * Math.PI) / 2), sin = -Math.sin((k * Math.PI) / 2); const u0 = (k % 2) / 2, v0 = k < 2 ? .5 : 0;
            ([[-1, -1], [1, -1], [1, 1], [-1, 1]] as const).forEach(([sx, sy]) => { const py = sy * y, pz = y; position.push(sx * x, py * cos - pz * sin, py * sin + pz * cos); normal.push(0, -sin, cos); uv.push(u0 + (c + (sx + 1) / 2) / cols / 2, v0 + (rows - 1 - r + (sy + 1) / 2) / rows / 2); });
            const b = k * 4; index.push(b, b + 1, b + 2, b, b + 2, b + 3);
          }
          for (const s of [-1, 1]) { const b = position.length / 3; ([[-1, -1], [1, -1], [1, 1], [-1, 1]] as const).forEach(([p, q]) => { position.push(s * x, p * y, q * y); normal.push(s, 0, 0); uv.push(0, 0); }); index.push(...(s > 0 ? [b, b + 1, b + 2, b, b + 2, b + 3] : [b, b + 2, b + 1, b, b + 3, b + 2])); }
          const geometry = new THREE.BufferGeometry(); geometry.setAttribute("position", new THREE.Float32BufferAttribute(position, 3)); geometry.setAttribute("normal", new THREE.Float32BufferAttribute(normal, 3)); geometry.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2)); geometry.setIndex(index); geometry.addGroup(0, 24, 0); geometry.addGroup(24, 12, 1);
          const mesh = new THREE.Mesh(geometry, [material, edge]); wall.add(mesh); const seed = r * cols + c + 1;
          tiles.push({ mesh, x: -W / 2 + (c + .5) * tw, y: H / 2 - (r + .5) * th, delay: (c / cols) * .62 + (r / rows) * .2 + hash(seed) * .18, lift: 0, seed });
        }
      };
      const resize = () => { const w = host!.clientWidth, h = host!.clientHeight; renderer.setSize(w, h); camera.aspect = w / h; camera.updateProjectionMatrix(); if (Math.abs(w / h - builtFor) > .02) build(); painted = -1; };
      resize(); const sizer = new ResizeObserver(resize); sizer.observe(host!);

      let px = 0, py = 0, cx = 0, cy = 0, over = false, frame = 0, last = performance.now(), visible = true;
      const move = (e: PointerEvent) => { if (e.pointerType !== "mouse") return; const r = host!.getBoundingClientRect(); px = ((e.clientX - r.left) / r.width) * 2 - 1; py = 1 - ((e.clientY - r.top) / r.height) * 2; over = true; }; const leave = () => { over = false; };
      stage!.addEventListener("pointermove", move); stage!.addEventListener("pointerleave", leave);

      const draw = (now: number) => {
        frame = requestAnimationFrame(draw); if (!visible || document.hidden) { last = now; return; }
        const dt = Math.min(2, (now - last) / 16.67), t = now / 1000; last = now; cx += ((over ? px : 0) - cx) * .06 * dt; cy += ((over ? py : 0) - cy) * .06 * dt;
        paintSheet();
        const seg = Math.min(2, Math.floor(state.face)), k = state.face - seg; const turning = reduced ? 0 : Math.sin(clamp01(k) * Math.PI), open = smooth(.55, 1, state.dive);
        const mx = cx * (viewH * camera.aspect) / 2, my = cy * viewH / 2;
        wall.position.z = -depth / 2 - turning * 4.2; wall.rotation.y = turning * (seg % 2 ? .42 : -.42) + cx * .035 * open; wall.rotation.x = turning * .12 - cy * .03 * open; wall.scale.setScalar(1.34 - .34 * smooth(0, 1, state.dive) + .035 * open * (1 - turning));
        tiles.forEach((tile) => {
          const e = smooth(0, 1, clamp01(k * 1.9 - tile.delay * .9)), air = Math.sin(e * Math.PI), b = smooth(0, 1, clamp01(state.blow * 1.7 - tile.delay * .7));
          const near = over && !reduced && open > .9 ? Math.max(0, 1 - Math.hypot(tile.x - mx, tile.y - my) / 2.3) : 0; tile.lift += (near * near * (3 - 2 * near) - tile.lift) * .12 * dt;
          const ripple = reduced ? 0 : Math.max(0, Math.sin(t * .9 - (tile.x - tile.y) * .5) - .82) * 1.1 * open * (1 - turning);
          const dirX = tile.x + (hash(tile.seed + 70) - .5) * 4, dirY = tile.y + (hash(tile.seed + 90) - .5) * 4;
          tile.mesh.position.set(tile.x + dirX * b * 2.6, tile.y + dirY * b * 2.6 + (hash(tile.seed + 30) - .5) * air * .5, (reduced ? 0 : air * (1.1 + hash(tile.seed) * 2.1)) + tile.lift * .75 + ripple + b * (5 + hash(tile.seed + 110) * 7));
          tile.mesh.rotation.set((seg + e) * (Math.PI / 2) + b * (hash(tile.seed + 20) - .5) * 5 + tile.lift * (tile.y - my) * -.12, b * (hash(tile.seed + 40) - .5) * 6 + tile.lift * (tile.x - mx) * .12, b * (hash(tile.seed + 60) - .5) * 4);
          tile.mesh.scale.setScalar(Math.max(.001, 1 - b * .55)); tile.mesh.visible = b < .995;
          if (b > 0 && tile.seed % 5 === 0) { // un cube sur cinq reste flotter autour du titre final
            const around = tile.seed * 2.39996, halfW = viewH * camera.aspect * .5, fx = Math.cos(around) * halfW * (.8 + hash(tile.seed + 5) * .16), fy = Math.sin(around) * viewH * (.36 + hash(tile.seed + 7) * .09) - .2; const idle = reduced ? 0 : t * .35;
            tile.mesh.position.set(tile.x + (fx - tile.x) * b, tile.y + (fy - tile.y) * b + Math.sin(t * .8 + tile.seed) * .12 * b, Math.sin(b * Math.PI) * 3.5); tile.mesh.scale.setScalar(1 - b * .52); tile.mesh.visible = true;
            tile.mesh.rotation.set(3 * Math.PI / 2 + b * (idle + tile.seed), b * (idle * .8 + tile.seed * 1.3), b * .4);
          }
        });
        quality(now); renderer.render(scene, camera);
      };
      const watcher = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; }); watcher.observe(host!);
      frame = requestAnimationFrame(draw); host!.dataset.scene = "webgl"; ScrollTrigger.refresh();
      stop = () => { cancelAnimationFrame(frame); watcher.disconnect(); sizer.disconnect(); stage!.removeEventListener("pointermove", move); stage!.removeEventListener("pointerleave", leave); clear(); renderer.dispose(); renderer.domElement.remove(); };
    }
    initialize().catch((error) => { console.error("[DiveWall]", error); if (!disposed) { host.dataset.scene = "fallback"; sheet.style.display = "none"; } });
    return () => { disposed = true; stop(); context.revert(); };
  }, []);

  return (
    <div ref={stageRef} className="relative h-[1150vh]">
      <div data-sky="" className="sticky top-0 h-[100svh] overflow-hidden bg-[radial-gradient(ellipse_70%_70%_at_50%_45%,#f4fbff,#a5d9fb)]">
        <div ref={hostRef} aria-hidden="true" className="absolute inset-0" />
        <canvas ref={sheetRef} aria-hidden="true" className="pointer-events-none absolute inset-0 h-full w-full" />
        {CHAPTERS.map((c, i) => {
          const centered = c.look === "sheet" || c.look === "end", white = c.look === "light";
          return (
            <div key={c.title} data-chapter="" className={`pointer-events-none absolute inset-0 mx-auto flex max-w-[1500px] flex-col px-6 [perspective:900px] sm:px-12 ${c.look === "sheet" ? "items-center justify-end pb-[7svh] text-center" : c.look === "end" ? "items-center justify-center text-center" : c.look === "photo" ? "items-start justify-end pb-[7svh]" : "items-start justify-end pb-[8svh] md:justify-center md:pb-0"}`} style={i ? { visibility: "hidden" } : undefined}>
              <div className={`flex flex-col ${centered ? "items-center" : "items-start"} ${c.look === "photo" ? "rounded-[2rem] bg-white p-6 sm:p-9" : ""}`}>
                {c.tag && <p data-rest="" className={`rounded-full px-4 py-1.5 text-sm font-semibold ${c.look === "photo" ? "bg-brand-100 text-brand-800" : "bg-white text-brand-800"}`}>{c.tag}</p>}
                <h2 data-title="" className={`mt-4 font-extrabold leading-[.96] tracking-[-.05em] ${white ? "text-white" : "text-[#0c2a45]"} ${c.look === "sheet" ? "text-[clamp(1.7rem,3.6vw,3.4rem)]" : c.look === "photo" ? "text-[clamp(2rem,4vw,4rem)]" : c.look === "end" ? "text-[clamp(2.8rem,8vw,7.6rem)]" : "max-w-[9ch] text-[clamp(2.6rem,6.6vw,6.8rem)]"}`}>{c.title}</h2>
                {c.text && <p data-rest="" className={`mt-4 max-w-[34ch] text-lg font-medium leading-7 ${white ? "text-white" : "text-[#0c2a45]/85"}`}>{c.text}</p>}
                {c.look === "end" && <Link data-rest="" href="/#formations" className="pointer-events-auto mt-9 rounded-full bg-brand-600 px-8 py-4 text-lg font-bold text-white shadow-[0_18px_44px_-12px_rgba(18,131,200,.9)] transition hover:scale-105 hover:bg-brand-700">Découvrir les formations</Link>}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
