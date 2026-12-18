"use client";

import Link from "next/link";
import { useEffect, useRef } from "react";
import { chapterIn, chapterIntro, chapterOut, clamp01, gsap, hash, ScrollTrigger, smooth } from "./chapters";
import { adaptiveQuality, chamferBox } from "./threeKit";

// Proposition H — « Le cube des lieux » : 26 petits cubes portant des morceaux de photos flottent, puis
// s'assemblent. Chaque côté du grand cube est une pièce ; ses trois étages pivotent l'un après l'autre,
// comme un Rubik's Cube, et la photo suivante se recompose sous les yeux. On peut aussi le faire tourner.

const CHAPTERS = [
  { tag: "Nos locaux", title: "Tout tient dans la box.", text: "Accueil, salle, café, salon : faites défiler pour assembler les morceaux.", sky: "#d3ecfd" },
  { tag: "Accueil", title: "On vous accueille.", text: "Vous poussez la porte, votre formation commence.", sky: "#ffe9cf" },
  { tag: "Salle de formation", title: "On travaille ensemble.", text: "Une grande table, un écran, un paperboard.", sky: "#d3ecfd" },
  { tag: "Espace café", title: "On respire.", text: "Grandes fenêtres, café chaud, et la discussion continue.", sky: "#fff0c4" },
  { tag: "Salon", title: "On prend le temps.", text: "Deux fauteuils pour un échange au calme.", sky: "#cfe3ff" },
  { tag: "À vous", title: "Il manque une pièce : vous.", text: "", sky: "#dff2ff" },
];
// Côtés du cube dans l'ordre d'apparition, avec le centre du recadrage carré (0 → 1).
const SIDES = [{ src: "/locaux/accueil.webp", at: .56 }, { src: "/locaux/salle-logo.webp", at: .64 }, { src: "/locaux/cafe-fenetre.webp", at: .42 }, { src: "/locaux/salon.webp", at: .64 }];

export function PhotoCube() {
  const stageRef = useRef<HTMLDivElement>(null);
  const hostRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const stage = stageRef.current, host = hostRef.current;
    if (!stage || !host) return;
    let disposed = false, stop = () => {};
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const state = { join: 0, side: 0, open: 0 };

    const context = gsap.context(() => {
      const chapters = gsap.utils.toArray<HTMLElement>("[data-chapter]", stage), sky = stage.querySelector("[data-sky]");
      if (!reduced) chapterIntro(chapters[0], .3);
      const tl = gsap.timeline({ scrollTrigger: { trigger: stage, start: "top top", end: "bottom bottom", scrub: reduced ? true : .8 } });
      chapterOut(tl, chapters[0], .3); tl.to(state, { join: 1, duration: 1.3, ease: "none" }, .1); tl.to(sky, { backgroundColor: CHAPTERS[1].sky, duration: .8 }, .6); chapterIn(tl, chapters[1], 1.1);
      for (let i = 1; i < 4; i++) {
        const at = i * 2.1; chapterOut(tl, chapters[i], at); tl.to(state, { side: i, duration: 1.35, ease: "none" }, at + .1); tl.to(sky, { backgroundColor: CHAPTERS[i + 1].sky, duration: .8 }, at + .4); chapterIn(tl, chapters[i + 1], at + .95);
      }
      chapterOut(tl, chapters[4], 8.4); tl.to(state, { open: 1, duration: 1.3, ease: "none" }, 8.5); tl.to(sky, { backgroundColor: CHAPTERS[5].sky, duration: .8 }, 8.7); chapterIn(tl, chapters[5], 9.1); tl.to({}, { duration: .5 });
    }, stage);

    async function initialize() {
      const load = (src: string) => new Promise<HTMLImageElement>((resolve, reject) => { const image = new Image(); image.onload = () => resolve(image); image.onerror = () => reject(new Error(src)); image.src = src; });
      const [THREE, ...images] = await Promise.all([import("three"), ...SIDES.map((s) => load(s.src))]);
      if (disposed) return;
      const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: "high-performance" }); host!.appendChild(renderer.domElement);
      const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(30, 1, .1, 100); camera.position.set(0, 0, 13.5);
      scene.add(new THREE.HemisphereLight(0xffffff, 0xcfe6f7, Math.PI * .72)); const sun = new THREE.DirectionalLight(0xffffff, Math.PI * .5); sun.position.set(-2.5, 4, 7); scene.add(sun);
      const quality = adaptiveQuality(renderer, 1.75, () => {});

      // Les quatre photos, recadrées en carré, dans une seule texture (2 × 2).
      const SIZE = 1024, atlas = document.createElement("canvas"); atlas.width = atlas.height = SIZE * 2; const g = atlas.getContext("2d")!;
      images.forEach((image, i) => { const side = image.height, x = Math.min(image.width - side, Math.max(0, image.width * SIDES[i].at - side / 2)); g.drawImage(image, x, 0, side, side, (i % 2) * SIZE, Math.floor(i / 2) * SIZE, SIZE, SIZE); });
      const texture = new THREE.CanvasTexture(atlas); texture.colorSpace = THREE.SRGBColorSpace; texture.anisotropy = 8;
      const photo = new THREE.MeshLambertMaterial({ map: texture }), paints = [0xffffff, 0x1c9ce5, 0xffffff, 0x8fd2f8, 0xffc93c].map((color) => new THREE.MeshStandardMaterial({ color, roughness: .32 }));
      const body = chamferBox(THREE, .07), cube = new THREE.Group(); scene.add(cube);

      type Bit = { group: import("three").Group; home: import("three").Vector3; from: import("three").Vector3; spin: import("three").Vector3; seed: number };
      const bits: Bit[] = [], tiles: import("three").BufferGeometry[] = []; let seed = 1; const N = new THREE.Vector3(), up = new THREE.Vector3(0, 1, 0);
      for (let y = -1; y <= 1; y++) for (let x = -1; x <= 1; x++) for (let z = -1; z <= 1; z++) {
        if (!x && !y && !z) continue; const group = new THREE.Group(), mesh = new THREE.Mesh(body, paints[Math.floor(hash(seed + 4) * paints.length)]); mesh.scale.setScalar(.985); group.add(mesh);
        for (let s = 0; s < 4; s++) {
          const angle = (s * Math.PI) / 2; N.set(0, 0, 1).applyAxisAngle(up, angle); if (Math.round(N.x * x + N.z * z) !== 1) continue;
          const column = Math.round(x * Math.cos(angle) - z * Math.sin(angle)) + 1, row = y + 1; // place du morceau dans la photo
          const tile = new THREE.PlaneGeometry(.9, .9), uv = tile.getAttribute("uv"); for (let k = 0; k < 4; k++) uv.setXY(k, ((s % 2) + (column + .05 + uv.getX(k) * .9) / 3) / 2, ((s < 2 ? 1 : 0) + (row + .05 + uv.getY(k) * .9) / 3) / 2);
          tiles.push(tile); const face = new THREE.Mesh(tile, photo); face.position.copy(N).multiplyScalar(.4965); face.rotation.y = angle; group.add(face);
        }
        const around = seed * 2.39996, far = 2.1 + hash(seed + 60) * 2.6;
        bits.push({ group, home: new THREE.Vector3(x, y, z), from: new THREE.Vector3(Math.cos(around) * far, Math.sin(around) * far * .8, (hash(seed + 20) - .5) * 4), spin: new THREE.Vector3((hash(seed + 30) - .5) * 1.5, (hash(seed + 40) - .5) * 5, (hash(seed + 50) - .5) * 1.2), seed }); cube.add(group); seed++;
      }
      const blurCanvas = document.createElement("canvas"); blurCanvas.width = blurCanvas.height = 128; const b = blurCanvas.getContext("2d")!, fade = b.createRadialGradient(64, 64, 0, 64, 64, 64); fade.addColorStop(0, "rgba(12,62,110,.5)"); fade.addColorStop(1, "rgba(12,62,110,0)"); b.fillStyle = fade; b.fillRect(0, 0, 128, 128);
      const shadeMap = new THREE.CanvasTexture(blurCanvas), shadeMaterial = new THREE.MeshBasicMaterial({ map: shadeMap, transparent: true, depthWrite: false }), shade = new THREE.Mesh(new THREE.PlaneGeometry(6.5, 1.5), shadeMaterial); scene.add(shade);

      let wide = true; const resize = () => { const w = host!.clientWidth, h = host!.clientHeight; renderer.setSize(w, h); camera.aspect = w / h; wide = w / h > 1.05; camera.position.z = wide ? 13.5 : 11 / Math.max(.46, w / h) * .78; if (wide) camera.setViewOffset(w, h, -w * .21, -h * .015, w, h); else camera.setViewOffset(w, h, 0, h * .17, w, h); camera.updateProjectionMatrix(); };
      resize(); const sizer = new ResizeObserver(resize); sizer.observe(host!);
      let px = 0, py = 0, cx = 0, cy = 0, drag = 0, speed = 0, grip: number | null = null, frame = 0, last = performance.now(), visible = true;
      const down = (e: PointerEvent) => { if ((e.target as HTMLElement).closest("a")) return; grip = e.clientX; stage!.style.cursor = "grabbing"; };
      const move = (e: PointerEvent) => { if (grip !== null) { speed = (e.clientX - grip) * .009; drag += speed; grip = e.clientX; } if (e.pointerType === "mouse" && !reduced) { px = (e.clientX / window.innerWidth) * 2 - 1; py = (e.clientY / window.innerHeight) * 2 - 1; } };
      const release = () => { grip = null; stage!.style.cursor = ""; };
      stage!.addEventListener("pointerdown", down); window.addEventListener("pointermove", move); window.addEventListener("pointerup", release); window.addEventListener("pointercancel", release);

      const draw = (now: number) => {
        frame = requestAnimationFrame(draw); if (!visible || document.hidden) { last = now; return; }
        const dt = Math.min(2, (now - last) / 16.67), t = reduced ? 0 : now / 1000; last = now; cx += (px - cx) * .06 * dt; cy += (py - cy) * .06 * dt;
        if (grip === null) { drag += speed * dt; speed *= Math.pow(.93, dt); const rest = Math.round(drag / (Math.PI * 2)) * Math.PI * 2; drag += (rest - drag) * .035 * dt; }
        const step = Math.min(2, Math.floor(state.side)), k = state.side - step, busy = Math.sin(clamp01(k) * Math.PI), whole = smooth(.75, 1, state.join) * (1 - smooth(0, .3, state.open));
        cube.rotation.set(.16 + cy * .14 + busy * .2, -.3 + cx * .28 + drag + busy * .28 - state.open * .5, busy * .05); cube.position.y = Math.sin(t * .9) * .07; cube.scale.setScalar(1 - busy * .07);
        bits.forEach((bit) => {
          const { home, from, spin, seed: n } = bit; const layer = 1 - home.y; // l'étage du haut part en premier
          const turn = smooth(0, 1, clamp01(k * 1.75 - layer * .375)), angle = -(step + turn) * (Math.PI / 2), c = Math.cos(angle), s = Math.sin(angle);
          const e = smooth(0, 1, clamp01(state.join * 1.5 - hash(n + 9) * .5)), away = 1 - e, o = smooth(0, 1, state.open), breathe = 1 + o * (.62 + Math.sin(t * 1.1 + n) * .05) + Math.sin(turn * Math.PI) * .05;
          const x = (home.x * c + home.z * s) * breathe, z = (-home.x * s + home.z * c) * breathe, y = home.y * breathe;
          bit.group.position.set(x * e + from.x * away + Math.sin(t * .6 + n) * .16 * away, y * e + from.y * away + Math.cos(t * .7 + n * 2) * .18 * away, z * e + from.z * away);
          bit.group.rotation.set(spin.x * away + Math.sin(t * .5 + n) * .14 * away + o * Math.sin(t * .7 + n) * .12, angle + spin.y * away * .35 + o * Math.sin(t * .6 + n * 3) * .2, spin.z * away); bit.group.scale.setScalar(.8 + .2 * e);
        });
        shade.position.set(0, -2.75 - state.open * .9, 0); shadeMaterial.opacity = whole * .9; quality(now); renderer.render(scene, camera);
      };
      const watcher = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; }); watcher.observe(host!);
      frame = requestAnimationFrame(draw); host!.dataset.scene = "webgl"; ScrollTrigger.refresh();
      stop = () => { cancelAnimationFrame(frame); watcher.disconnect(); sizer.disconnect(); stage!.removeEventListener("pointerdown", down); window.removeEventListener("pointermove", move); window.removeEventListener("pointerup", release); window.removeEventListener("pointercancel", release); tiles.forEach((x) => x.dispose()); body.dispose(); photo.dispose(); paints.forEach((x) => x.dispose()); texture.dispose(); shadeMap.dispose(); shadeMaterial.dispose(); shade.geometry.dispose(); renderer.dispose(); renderer.domElement.remove(); };
    }
    initialize().catch((error) => { console.error("[PhotoCube]", error); if (!disposed) host.dataset.scene = "fallback"; });
    return () => { disposed = true; stop(); context.revert(); };
  }, []);

  return (
    <div ref={stageRef} className="relative h-[1000vh]">
      <div data-sky="" className="sticky top-0 h-[100svh] cursor-grab touch-pan-y select-none overflow-hidden" style={{ backgroundColor: CHAPTERS[0].sky }}>
        <div aria-hidden="true" className="absolute inset-0 bg-[radial-gradient(ellipse_55%_60%_at_70%_45%,rgb(255_255_255/.95),transparent_72%)] max-md:bg-[radial-gradient(ellipse_90%_45%_at_50%_34%,rgb(255_255_255/.95),transparent_72%)]" />
        <div ref={hostRef} role="img" aria-label="Cube 3D portant les photos des locaux de Box.academy" className="absolute inset-0" />
        {CHAPTERS.map((c, i) => (
          <div key={c.tag} data-chapter="" className="pointer-events-none absolute inset-0 mx-auto flex max-w-[1400px] flex-col justify-end px-6 pb-[7svh] text-[#0c2a45] [perspective:900px] sm:px-12 md:justify-center md:pb-0" style={i ? { visibility: "hidden" } : undefined}>
            <p data-rest="" className="w-fit rounded-full bg-white px-4 py-1.5 text-sm font-semibold text-brand-800">{c.tag}</p>
            <h2 data-title="" className="mt-4 text-[clamp(2.5rem,6vw,6rem)] font-extrabold leading-[.96] tracking-[-.05em] md:max-w-[46%]">{c.title}</h2>
            {c.text && <p data-rest="" className="mt-4 max-w-[34ch] text-lg leading-7 text-[#0c2a45]/80">{c.text}</p>}
            {i === CHAPTERS.length - 1 && <Link data-rest="" href="/#formations" className="pointer-events-auto mt-8 w-fit rounded-full bg-brand-600 px-8 py-4 text-lg font-bold text-white shadow-[0_18px_44px_-12px_rgba(18,131,200,.9)] transition hover:bg-brand-700">Découvrir les formations</Link>}
          </div>
        ))}
      </div>
    </div>
  );
}
