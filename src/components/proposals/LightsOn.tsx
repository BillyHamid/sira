"use client";

import { useEffect, useRef, useState } from "react";
import { chapterIn, chapterIntro, chapterOut, clamp01, gsap, ScrollTrigger, smooth } from "./chapters";
import { PhotoCard, type PhotoChapter } from "./PhotoCard";
import { adaptiveQuality } from "./threeKit";

// Proposition I — « On allume » : les locaux au petit matin, lumières éteintes. L'interrupteur (ou le
// défilement) allume chaque pièce : rubans LED un par un, logo lettre par lettre, plafonniers ensuite.
// Une seule photo par pièce : le rendu « éteint » et l'arrivée de la lumière sont calculés par le shader,
// à partir de la position réelle des lampes sur la photo (repère 1500 × 1000).

const CHAPTERS: PhotoChapter[] = [
  { tag: "Au petit matin", title: "Allumez, on ouvre.", text: "Appuyez sur l'interrupteur, ou faites défiler." },
  { tag: "Accueil", title: "Bienvenue chez nous.", text: "Votre formation commence ici." },
  { tag: "Salle de formation", title: "De la place pour tous.", text: "Une grande table où chacun voit l'écran et peut prendre la parole." },
  { tag: "Espace café", title: "La pause fait partie du programme.", text: "Un café, une grande table, et la discussion continue." },
  { tag: "L'équipe", title: "On vous attend.", text: "Choisissez votre formation, on s'occupe du reste.", cta: true, low: true },
];

type Light = readonly [x1: number, y1: number, x2: number, y2: number, radius: number, delay: number];
type Scene = { src: string; name: string; focus: readonly [number, number]; lights: readonly Light[]; sign: readonly [number, number, number, number] };
const SCENES: readonly Scene[] = [
  { src: "/locaux/accueil.webp", name: "Accueil", focus: [760, 480], sign: [560, 290, 1245, 460], lights: [[350, 150, 355, 480, 120, .1], [523, 145, 526, 450, 120, .32], [1080, 25, 1073, 565, 120, .54], [1226, 25, 1205, 750, 120, .76], [1386, 25, 1356, 750, 130, .98], [1270, 900, 1270, 1000, 160, 1.1]] },
  { src: "/locaux/salle.webp", name: "Salle de formation", focus: [750, 480], sign: [0, 0, 0, 0], lights: [[500, 128, 610, 128, 260, .1], [955, 128, 1060, 128, 260, .3], [330, 45, 520, 45, 420, .6], [1065, 45, 1280, 45, 420, .8]] },
  { src: "/locaux/cafe-fenetre.webp", name: "Espace café", focus: [720, 500], sign: [0, 0, 0, 0], lights: [[250, 45, 400, 45, 380, .1], [700, 10, 860, 10, 420, .4], [1200, 200, 1200, 500, 420, .7]] },
  { src: "/locaux/equipe.webp", name: "L'équipe", focus: [920, 570], sign: [270, 330, 1500, 640], lights: [[135, 0, 160, 400, 190, .1], [1240, 0, 1240, 140, 220, .35], [1245, 790, 1250, 900, 220, .5], [700, 500, 800, 500, 520, .75]] },
];

const VERTEX = `uniform vec2 shift; varying vec2 vS; void main() { vS = position.xy; gl_Position = vec4(position.xy + shift, 0., 1.); }`;
const FRAGMENT = `
precision highp float; uniform sampler2D map; uniform vec2 center, span; uniform vec4 seg[6], sign_; uniform vec3 lamp[6]; uniform float letters, average, flash; varying vec2 vS;
void main() {
  vec2 p = center + vS * span * vec2(1., -1.); vec3 on = texture2D(map, vec2(p.x / 1500., 1. - p.y / 1000.)).rgb;
  float total = 0., lit = 0., glow = 0.;
  for (int i = 0; i < 6; i++) { if (lamp[i].x <= 0.) continue; vec2 a = seg[i].xy, b = seg[i].zw - a, q = p - a; float d = length(q - b * clamp(dot(q, b) / max(dot(b, b), 1.), 0., 1.)); float w = exp(-d * d / (lamp[i].x * lamp[i].x)); total += w; lit += w * lamp[i].y; glow += exp(-d / (lamp[i].x * .5)) * lamp[i].z; }
  float level = mix(average, lit / max(total, .001), clamp(total * 1.6, 0., 1.));
  if (sign_.z > 0. && p.x > sign_.x && p.x < sign_.z && p.y > sign_.y && p.y < sign_.w) { // enseigne : de gauche à droite
    float bright = smoothstep(.56, .76, min(on.r, min(on.g, on.b))); float sweep = smoothstep(0., .06, letters * 1.1 - (p.x - sign_.x) / (sign_.z - sign_.x)); level = mix(level, sweep, bright);
  }
  float grey = dot(on, vec3(.3, .59, .11)); vec3 off = mix(vec3(grey), on, .5) * vec3(.6, .73, .88) + vec3(.16, .21, .27); off *= 1. - .3 * smoothstep(.6, .95, max(grey, on.r)); // petit matin bleuté, lampes éteintes
  vec3 color = mix(off, on, clamp(level, 0., 1.)) + on * vec3(1., .86, .6) * (glow * .5 + flash * .12);
  gl_FragColor = vec4(color, 1.);
}`;

// Allumage façon néon : deux hésitations, puis la pleine lumière.
const strike = (t: number) => t <= 0 ? 0 : t < .05 ? .8 : t < .11 ? .1 : t < .16 ? .9 : t < .21 ? .3 : smooth(.21, .42, t) * .4 + .6;
const LETTERS = 1.15, DONE = 1.5;

export function LightsOn() {
  const stageRef = useRef<HTMLDivElement>(null);
  const hostRef = useRef<HTMLDivElement>(null);
  const toggleRef = useRef<() => void>(() => {});
  const [lit, setLit] = useState([false, false, false, false]);
  const [room, setRoom] = useState(0);

  useEffect(() => {
    const stage = stageRef.current, host = hostRef.current;
    if (!stage || !host) return;
    let disposed = false, stop = () => {};
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const state = { room: 0, wake: 0 };
    const lamps = SCENES.map(() => ({ on: false, since: -1e9, touched: false })); let current = 0;
    const publish = () => setLit(lamps.map((l) => l.on));
    const turn = (i: number, on: boolean) => { if (lamps[i].on === on) return; lamps[i].on = on; lamps[i].since = performance.now(); publish(); };
    toggleRef.current = () => { lamps[current].touched = true; turn(current, !lamps[current].on); };

    const context = gsap.context(() => {
      const chapters = gsap.utils.toArray<HTMLElement>("[data-chapter]", stage);
      if (!reduced) chapterIntro(chapters[0], .3);
      const tl = gsap.timeline({ scrollTrigger: { trigger: stage, start: "top top", end: "bottom bottom", scrub: reduced ? true : .7 } });
      tl.to(state, { wake: 1, duration: .4, ease: "none" }, .05);
      chapterOut(tl, chapters[0], .35); chapterIn(tl, chapters[1], .75);
      for (let i = 1; i < 4; i++) {
        const at = i * 2.1;
        chapterOut(tl, chapters[i], at - .1); tl.to(state, { room: i, duration: 1.1, ease: "power2.inOut" }, at + .05); chapterIn(tl, chapters[i + 1], at + .95);
      }
      tl.to({}, { duration: .5 });
    }, stage);

    async function initialize() {
      const load = (src: string) => new Promise<HTMLImageElement>((resolve, reject) => { const image = new Image(); image.onload = () => resolve(image); image.onerror = () => reject(new Error(src)); image.src = src; });
      const [THREE, ...images] = await Promise.all([import("three"), ...SCENES.map((s) => load(s.src))]);
      if (disposed) return;
      const renderer = new THREE.WebGLRenderer({ antialias: false, powerPreference: "high-performance" }); renderer.setClearColor(0xffffff, 1); renderer.autoClear = false; host!.appendChild(renderer.domElement);
      const quality = adaptiveQuality(renderer, 1.5, () => {}), camera = new THREE.Camera(), quad = new THREE.PlaneGeometry(2, 2);
      const views = SCENES.map((s, i) => {
        const texture = new THREE.Texture(images[i]); texture.anisotropy = 4; texture.needsUpdate = true; renderer.initTexture(texture);
        const uniforms = {
          map: { value: texture }, center: { value: new THREE.Vector2() }, span: { value: new THREE.Vector2() }, shift: { value: new THREE.Vector2() }, letters: { value: 0 }, average: { value: 0 }, flash: { value: 0 }, sign_: { value: new THREE.Vector4(...s.sign) },
          seg: { value: Array.from({ length: 6 }, (_, k) => { const l = s.lights[k]; return l ? new THREE.Vector4(l[0], l[1], l[2], l[3]) : new THREE.Vector4(); }) },
          lamp: { value: Array.from({ length: 6 }, (_, k) => new THREE.Vector3(s.lights[k]?.[4] ?? 0, 0, 0)) },
        };
        const material = new THREE.ShaderMaterial({ vertexShader: VERTEX, fragmentShader: FRAGMENT, uniforms, depthTest: false }); const mesh = new THREE.Mesh(quad, material); mesh.frustumCulled = false; const scene = new THREE.Scene(); scene.add(mesh);
        return { scene, uniforms, material, texture };
      });
      let w = 1, h = 1; const resize = () => { w = host!.clientWidth; h = host!.clientHeight; renderer.setSize(w, h); }; resize();
      const sizer = new ResizeObserver(resize); sizer.observe(host!);
      let px = 0, py = 0, cx = 0, cy = 0, frame = 0, visible = true;
      const move = (e: PointerEvent) => { if (e.pointerType !== "mouse" || reduced) return; px = (e.clientX / window.innerWidth) * 2 - 1; py = (e.clientY / window.innerHeight) * 2 - 1; };
      stage!.addEventListener("pointermove", move);

      const draw = (now: number) => {
        frame = requestAnimationFrame(draw); if (!visible || document.hidden) return; cx += (px - cx) * .05; cy += (py - cy) * .05;
        const here = Math.round(state.room); if (here !== current) { current = here; setRoom(here); }
        if (!lamps[0].touched && state.wake > .3) turn(0, true);
        for (let i = 1; i < 4; i++) if (!lamps[i].touched && state.room > i - .22) turn(i, true);
        quality(now); // avant le dessin : changer la résolution vide le canvas
        renderer.clear(); const S = Math.max(w / 1500, h / 1000) * 1.07, halfW = w / 2 / S, halfH = h / 2 / S, gap = 2.06;
        views.forEach((v, i) => {
          const offset = (i - state.room) * gap; if (Math.abs(offset) >= 2.05) return;
          const s = SCENES[i], l = lamps[i], u = v.uniforms, t = reduced ? (l.on ? 9 : 0) : (now - l.since) / 1000; let sum = 0;
          s.lights.forEach((light, k) => { const level = l.on ? strike(t - light[5]) : 1 - smooth(0, .22, t); sum += level; u.lamp.value[k].y = level; u.lamp.value[k].z = l.on && !reduced ? level * (1 - smooth(light[5], light[5] + 1.1, t)) * .8 + level * .12 : 0; });
          u.average.value = sum / s.lights.length; u.letters.value = l.on ? clamp01((t - LETTERS) / .9) : 1 - smooth(0, .22, t); u.flash.value = l.on && !reduced ? smooth(DONE, DONE + .2, t) * (1 - smooth(DONE + .2, DONE + 1, t)) : 0;
          const keep = (value: number, half: number, size: number) => Math.min(size - half, Math.max(half, value));
          u.center.value.set(keep(keep(s.focus[0], halfW * 1.05, 1500) + cx * 22 - offset * halfW * .03, halfW, 1500), keep(s.focus[1] + cy * 12, halfH, 1000)); u.span.value.set(halfW, halfH); u.shift.value.set(offset, 0);
          renderer.render(v.scene, camera);
        });
      };
      const watcher = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; }); watcher.observe(host!);
      frame = requestAnimationFrame(draw); host!.dataset.scene = "webgl"; host!.style.backgroundImage = "none"; ScrollTrigger.refresh();
      stop = () => { cancelAnimationFrame(frame); watcher.disconnect(); sizer.disconnect(); stage!.removeEventListener("pointermove", move); views.forEach((v) => { v.material.dispose(); v.texture.dispose(); }); quad.dispose(); renderer.dispose(); renderer.domElement.remove(); };
    }
    initialize().catch((error) => { console.error("[LightsOn]", error); if (!disposed) host.dataset.scene = "fallback"; });
    return () => { disposed = true; stop(); context.revert(); };
  }, []);

  const on = lit[room];
  return (
    <div ref={stageRef} className="relative h-[950vh]">
      <div data-sky="" className="sticky top-0 h-[100svh] overflow-hidden bg-[#dff2ff]">
        <div ref={hostRef} role="img" aria-label="Les locaux de Box.academy : accueil, salle de formation, espace café, équipe" className="absolute inset-0 bg-[url(/locaux/accueil.webp)] bg-cover bg-center" />
        {CHAPTERS.map((c, i) => <PhotoCard key={c.tag} chapter={c} first={i === 0} />)}
        <button
          type="button" role="switch" aria-checked={on} aria-label={`Lumière : ${SCENES[room].name}`} onClick={() => toggleRef.current()}
          className="absolute right-4 top-24 cursor-pointer rounded-[1.6rem] bg-white p-3 shadow-[0_24px_60px_-18px_rgba(12,42,69,.7)] transition hover:scale-[1.04] focus-visible:outline-4 focus-visible:outline-offset-4 focus-visible:outline-brand-400 sm:right-12 sm:top-1/2 sm:-translate-y-1/2 sm:p-4"
        >
          <span className="relative block h-28 w-16 rounded-xl bg-slate-200 p-1 [perspective:300px] sm:h-40 sm:w-24">
            <span className={`flex h-full w-full flex-col items-center justify-between rounded-lg bg-linear-to-b py-3 transition duration-150 ${on ? "from-white to-slate-100 shadow-[0_-7px_0_#cbd5e1] [transform:rotateX(14deg)]" : "from-slate-100 to-white shadow-[0_7px_0_#cbd5e1] [transform:rotateX(-14deg)]"}`}>
              <span className={`h-2 w-8 rounded-full transition ${on ? "bg-[#ffc93c] shadow-[0_0_16px_4px_rgba(255,201,60,.8)]" : "bg-slate-300"}`} />
              <svg viewBox="0 0 48 48" aria-hidden="true" className={`h-8 w-8 sm:h-11 sm:w-11 ${on ? "text-brand-500" : "text-slate-400"}`} fill="none" stroke="currentColor" strokeWidth="3" strokeLinejoin="round"><path d="M6 15 24 5l18 10v18L24 43 6 33ZM6 15l18 10 18-10M24 25v18" /></svg>
              <span className="text-xs font-bold text-[#0c2a45]">{on ? "Allumé" : "Éteint"}</span>
            </span>
          </span>
        </button>
      </div>
    </div>
  );
}
