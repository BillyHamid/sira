"use client";

import Link from "next/link";
import { useEffect, useRef } from "react";
import { chapterIn, chapterIntro, chapterOut, gsap, ScrollTrigger, smooth } from "./chapters";
import { createWorld, RADIUS, STEP } from "./planetWorld";
import { adaptiveQuality } from "./threeKit";

// Proposition G — « La petite planète » : trois apprenants font le tour d'un monde miniature. Le
// défilement fait tourner la planète (et marcher les personnages) d'un lieu à l'autre ; un clic
// les fait sauter.

const CHAPTERS = [
  { tag: "Départ", title: "Faites le tour de votre formation.", text: "Défilez pour avancer avec le groupe. Touchez l'écran, ils sautent." },
  { tag: "Étape 1 · Évaluation", title: "Dites ce que vous en pensez.", text: "8 critères à noter sur votre téléphone, un commentaire libre. 100 % anonyme." },
  { tag: "Étape 2 · Quiz", title: "Montez sur scène.", text: "Toute la salle répond en direct et le classement bouge à chaque question." },
  { tag: "Étape 3 · Attestation", title: "Repartez avec la preuve.", text: "Votre nom est inscrit automatiquement. Il ne reste qu'à télécharger." },
  { tag: "Arrivée", title: "Prenez de la hauteur.", text: "" },
];
const SKIES = ["#bfe6ff", "#ffe9a8", "#ffd0c4", "#bdf0de", "#c9e4ff"];

export function TinyPlanet() {
  const stageRef = useRef<HTMLDivElement>(null);
  const hostRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const stage = stageRef.current, host = hostRef.current;
    if (!stage || !host) return;
    let disposed = false, stop = () => {};
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const state = { at: 0, lift: 0 }; // at : lieu courant (0 → 4) ; lift : envol final

    const context = gsap.context(() => {
      const chapters = gsap.utils.toArray<HTMLElement>("[data-chapter]", stage);
      if (!reduced) chapterIntro(chapters[0], .5);
      const tl = gsap.timeline({ scrollTrigger: { trigger: stage, start: "top top", end: "bottom bottom", scrub: reduced ? true : .8 } });
      for (let i = 0; i < 4; i++) {
        const at = .4 + i * 2;
        chapterOut(tl, chapters[i], at);
        tl.to(state, { at: i + 1, duration: 1.4, ease: "sine.inOut" }, at);
        tl.to("[data-sky]", { backgroundColor: SKIES[i + 1], duration: 1.2, ease: "none" }, at + .1);
        tl.to(`[data-dot="${i + 1}"]`, { scale: 1.5, backgroundColor: "#1c9ce5", duration: .2 }, at + 1.2);
        chapterIn(tl, chapters[i + 1], at + .95);
      }
      tl.to(state, { lift: 1, duration: 2.4, ease: "none" }, 7.9);
    }, stage);

    async function initialize() {
      const [THREE, { RoomEnvironment }] = await Promise.all([import("three"), import("three/addons/environments/RoomEnvironment.js"), document.fonts.ready]);
      if (disposed) return;
      const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: "high-performance" });
      renderer.toneMapping = THREE.NeutralToneMapping; renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFShadowMap; renderer.shadowMap.autoUpdate = false;
      host!.appendChild(renderer.domElement);

      const scene = new THREE.Scene(); const camera = new THREE.PerspectiveCamera(34, 1, .1, 90);
      const generator = new THREE.PMREMGenerator(renderer), room = new RoomEnvironment(); const environment = generator.fromScene(room, .04);
      scene.environment = environment.texture; scene.environmentIntensity = .42; room.dispose(); generator.dispose();
      scene.add(new THREE.HemisphereLight(0xffffff, 0xffe7bd, 1.35));
      const sun = new THREE.DirectionalLight(0xfff1d0, 2.7); sun.position.set(-7, 11, 10); sun.castShadow = true; sun.shadow.mapSize.setScalar(1024); sun.shadow.normalBias = .04; sun.shadow.radius = 4;
      Object.assign(sun.shadow.camera, { left: -8, right: 8, top: 7, bottom: -6, near: 1, far: 34 }); scene.add(sun);

      // La planète est centrée sous la caméra : son sommet est à y = 0.
      const world = createWorld(THREE, getComputedStyle(document.body).fontFamily);
      const globe = new THREE.Group(); globe.position.y = -RADIUS; globe.add(world.planet, world.clouds); scene.add(globe);
      const troop = new THREE.Group(); troop.position.set(0, .03, .62); scene.add(troop);
      world.walkers.forEach((w, i) => { w.root.position.set([.15, -.72, .98][i], 0, [.28, .02, -.06][i]); w.root.scale.setScalar([1, .92, .96][i]); troop.add(w.root); });

      const quality = adaptiveQuality(renderer, 1.25, () => { sun.castShadow = false; });
      let wide = true;
      const resize = () => {
        const w = host!.clientWidth, h = host!.clientHeight; wide = w >= 768 && w / h > 1.05; renderer.setSize(w, h); camera.aspect = w / h;
        if (wide) camera.setViewOffset(w, h, -w * .17, 0, w, h); else camera.setViewOffset(w, h, 0, -h * .13, w, h);
        camera.updateProjectionMatrix();
      };
      resize(); const sizer = new ResizeObserver(resize); sizer.observe(host!);

      let px = 0, py = 0, cx = 0, cy = 0, jumpAt = -9, angle = 0, stride = 0, walk = 0, heading = 1, frame = 0, last = performance.now(), visible = true, tick = 0;
      const move = (e: PointerEvent) => { if (e.pointerType !== "mouse") return; px = e.clientX / window.innerWidth - .5; py = e.clientY / window.innerHeight - .5; };
      const jump = (e: MouseEvent) => { if (!(e.target as HTMLElement).closest("a")) jumpAt = performance.now() / 1000; };
      stage!.addEventListener("pointermove", move); stage!.addEventListener("click", jump);
      const balloon = world.planet.getObjectByName("balloon")!;

      const draw = (now: number) => {
        frame = requestAnimationFrame(draw);
        if (!visible || document.hidden) { last = now; return; }
        const dt = Math.min(2, (now - last) / 16.67), t = now / 1000; last = now;
        cx += (px - cx) * .05 * dt; cy += (py - cy) * .05 * dt;

        // Rotation de la planète, et démarche déduite de la distance parcourue au sol.
        const next = state.at * STEP, delta = next - angle; angle = next;
        world.planet.rotation.z = angle; world.clouds.rotation.z = angle * .62 + (reduced ? 0 : t * .012);
        stride += delta * RADIUS * 4.2; const speed = Math.min(1, Math.abs(delta) * 60 / dt);
        walk += ((speed > .02 ? Math.max(.35, speed) : 0) - walk) * .16 * dt; if (Math.abs(delta) > .0004) heading = Math.sign(delta);

        world.walkers.forEach((w, i) => {
          const phase = stride + i * 1.9, swing = Math.sin(phase) * .85 * walk; const idle = 1 - Math.min(1, walk * 2.2);
          w.legs[0].rotation.x = swing; w.legs[1].rotation.x = -swing;
          const wave = reduced ? 0 : idle * smooth(.25, .6, Math.sin(t * .7 + i * 2.1)); // à l'arrêt, ils saluent chacun leur tour
          w.arms[0].rotation.set(-swing * .9, 0, -.12); w.arms[1].rotation.set(swing * .9, 0, .12 + wave * (2.45 + Math.sin(t * 9) * .28));
          const hop = Math.max(0, t - jumpAt - i * .09), air = hop < .62 ? Math.sin((hop / .62) * Math.PI) : 0;
          w.body.position.y = Math.abs(Math.sin(phase)) * .07 * walk + air * 1.15 + (reduced ? 0 : Math.sin(t * 2.2 + i) * .012 * idle);
          if (air > 0) { w.arms[0].rotation.z = -2.5 * air; w.arms[1].rotation.z = 2.5 * air; w.legs[0].rotation.x = -.5 * air; w.legs[1].rotation.x = .5 * air; }
          const target = (1 - idle) * (Math.PI / 2 - .25) * heading + idle * [.25, .45, -.25][i]; w.root.rotation.y += (target - w.root.rotation.y) * .14 * dt;
          w.head.rotation.y = idle * cx * 1.1; w.head.rotation.z = Math.sin(t * 1.6 + i) * .05 * idle;
        });

        // Les lieux sortent de terre à l'approche du groupe.
        world.stations.forEach((g, i) => { const gap = Math.abs(state.at - i); const e = reduced ? 1 : 1 - smooth(.28, .8, gap); const pop = e <= 0 ? .001 : e * (1 + Math.sin(e * Math.PI) * .22); g.scale.set(pop, Math.max(.001, pop * (.75 + .25 * e)), pop); g.visible = e > 0; });
        if (!reduced) world.spinners.forEach(({ object, base, phase }) => { object.position.y = base + Math.sin(t * 1.5 + phase) * .07; object.rotation.y = Math.sin(t * .9 + phase) * .4; });
        // Final : le groupe saute dans la nacelle, puis la montgolfière décolle.
        const board = smooth(0, .34, state.lift), fly = smooth(.36, 1, state.lift);
        balloon.position.y = .42 + Math.sin(t * .9) * .05 + fly * 3.1; balloon.position.x = Math.sin(fly * 2.4) * .7; balloon.rotation.y = fly * 1.4;
        const basket = -.12 + balloon.position.y; troop.scale.setScalar(1.12 - board * .58);
        troop.position.set(balloon.position.x * board, .03 + (basket - .03) * board + Math.sin(board * Math.PI) * .9, .62 - 2.12 * board);
        world.walkers.forEach((w, i) => { w.root.position.x = [.15, -.72, .98][i] * (1 - board * .62) - .08 * board; });

        const far = (wide ? 14.2 : 18.5) + fly * 4.5;
        camera.position.set(cx * 2.2, 2.9 - cy * 1.2 + fly * 1.2, far); camera.lookAt(cx * .3, (wide ? .85 : 1.5) + fly * 2, 0);
        renderer.shadowMap.needsUpdate = tick++ % 2 === 0; quality(now); renderer.render(scene, camera);
      };
      const watcher = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; }); watcher.observe(host!);
      frame = requestAnimationFrame(draw); host!.dataset.scene = "webgl"; ScrollTrigger.refresh();
      stop = () => { cancelAnimationFrame(frame); watcher.disconnect(); sizer.disconnect(); stage!.removeEventListener("pointermove", move); stage!.removeEventListener("click", jump); world.dispose(scene); environment.dispose(); renderer.dispose(); renderer.domElement.remove(); };
    }
    initialize().catch((error) => { console.error("[TinyPlanet]", error); if (!disposed) host.dataset.scene = "fallback"; });
    return () => { disposed = true; stop(); context.revert(); };
  }, []);

  return (
    <div ref={stageRef} className="relative h-[1000vh]">
      <div data-sky="" className="sticky top-0 h-[100svh] cursor-pointer overflow-hidden" style={{ backgroundColor: SKIES[0] }}>
        <div aria-hidden="true" className="absolute inset-0 bg-[radial-gradient(ellipse_65%_60%_at_62%_38%,rgba(255,255,255,.9),transparent_75%)]" />
        <div ref={hostRef} aria-hidden="true" className="absolute inset-0" />
        {CHAPTERS.map((c, i) => (
          <div key={c.tag} data-chapter="" className="pointer-events-none absolute inset-0 mx-auto flex max-w-[1500px] flex-col items-center px-6 pt-[84px] text-center [perspective:900px] sm:px-12 md:items-start md:justify-center md:pb-[12svh] md:pt-0 md:text-left" style={i ? { visibility: "hidden" } : undefined}>
            <p data-rest="" className="rounded-full bg-white/90 px-4 py-1.5 text-sm font-semibold text-brand-700">{c.tag}</p>
            <h2 data-title="" className="mt-4 max-w-[12ch] text-[clamp(2.3rem,5.4vw,5.4rem)] font-extrabold leading-[.97] tracking-[-.05em] text-[#0c2a45]">{c.title}</h2>
            {c.text && <p data-rest="" className="mt-4 max-w-[32ch] text-[17px] leading-7 text-[#0c2a45]/85">{c.text}</p>}
            {i === 4 && <Link data-rest="" href="/#formations" className="pointer-events-auto mt-7 rounded-full bg-brand-600 px-8 py-4 text-lg font-bold text-white shadow-[0_18px_44px_-12px_rgba(18,131,200,.9)] transition hover:scale-105 hover:bg-brand-700">Découvrir les formations</Link>}
          </div>
        ))}
        <div aria-hidden="true" className="pointer-events-none absolute bottom-7 left-1/2 flex -translate-x-1/2 items-center gap-3 rounded-full bg-white/85 px-4 py-2.5">
          {CHAPTERS.map((c, i) => <span key={c.tag} data-dot={i} className="h-2 w-2 rounded-full" style={{ backgroundColor: i ? "#b7cfe0" : "#1c9ce5" }} />)}
        </div>
      </div>
    </div>
  );
}
