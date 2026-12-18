"use client";

import Link from "next/link";
import { useEffect, useRef } from "react";
import { chapterIn, chapterIntro, chapterOut, clamp01, gsap, hash, ScrollTrigger, smooth } from "./chapters";
import { adaptiveQuality, chamferBox } from "./threeKit";
import { buildShapes } from "./voxels";

// Proposition E — « La matière vivante » : quelques milliers de cubes forment une sculpture qui se
// défait et se recompose au défilement. La souris les repousse, un clic les fait exploser.
// Avec `home` (bas de la page d'accueil) : plus courte, et la 3D ne se charge qu'à l'approche.

const CHAPTERS = [
  { tag: "Bienvenue", title: "La formation prend forme.", text: "Touchez les cubes pour les faire exploser, puis faites défiler.", side: "center" },
  { tag: "01 · Évaluation", title: "Votre avis brille.", text: "8 critères à noter, un commentaire libre. Quelques minutes, 100 % anonyme.", side: "left" },
  { tag: "02 · Quiz", title: "Le groupe joue.", text: "Toute la salle répond en direct et le classement bouge à chaque question.", side: "right" },
  { tag: "03 · Attestation", title: "Chapeau bas.", text: "Votre nom est inscrit automatiquement. Il ne reste qu'à télécharger.", side: "left" },
  { tag: "À vous", title: "Entrez dans la vague.", text: "", side: "center" },
] as const;
const SKIES = ["#cdeaff", "#ffeeb0", "#ffd8cc", "#c4f3e2", "#d3ebff"];

const SIDE = {
  center: "items-center justify-end pb-[9svh] text-center",
  left: "items-center justify-end pb-[9svh] text-center md:items-start md:justify-center md:pb-0 md:text-left",
  right: "items-center justify-end pb-[9svh] text-center md:items-end md:justify-center md:pb-0 md:text-right",
};

export function CubeMorph({ home = false }: { home?: boolean }) {
  const stageRef = useRef<HTMLDivElement>(null);
  const hostRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const stage = stageRef.current, host = hostRef.current;
    if (!stage || !host) return;
    let disposed = false, stop = () => {};
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const state = { m: 0, side: 0, spin: 0 }; // m : forme courante (0 → 4) ; side : -1 gauche, 1 droite

    // --- Défilement : textes, ciel et progression de la sculpture sur une seule timeline ---
    const context = gsap.context(() => {
      const chapters = gsap.utils.toArray<HTMLElement>("[data-chapter]", stage);
      if (!reduced) {
        if (home) { gsap.set(chapters[0], { autoAlpha: 0 }); ScrollTrigger.create({ trigger: stage, start: "top 45%", once: true, onEnter: () => { gsap.set(chapters[0], { autoAlpha: 1 }); chapterIntro(chapters[0], 0); } }); }
        else chapterIntro(chapters[0], .9);
      }
      const tl = gsap.timeline({ scrollTrigger: { trigger: stage, start: "top top", end: "bottom bottom", scrub: reduced ? true : .9 } });
      const sides = [0, 1, -1, 1, 0];
      for (let i = 0; i < 4; i++) {
        const at = .5 + i * 2;
        chapterOut(tl, chapters[i], at);
        tl.to(state, { m: i + 1, side: sides[i + 1], duration: 1.3, ease: "none" }, at + .05);
        tl.to("[data-sky]", { backgroundColor: SKIES[i + 1], duration: 1.1, ease: "none" }, at + .15);
        chapterIn(tl, chapters[i + 1], at + .85);
      }
      tl.to({}, { duration: .7 });
    }, stage);

    async function initialize() {
      const [THREE, { RoomEnvironment }] = await Promise.all([
        import("three"), import("three/addons/environments/RoomEnvironment.js"), document.fonts.ready,
      ]);
      if (disposed) return;
      const small = window.innerWidth < 760;
      const COUNT = small ? 1800 : 3600;
      const shapes = buildShapes(COUNT, getComputedStyle(document.body).fontFamily);

      const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: "high-performance" });
      renderer.toneMapping = THREE.NeutralToneMapping;
      renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFShadowMap;
      renderer.shadowMap.autoUpdate = false; // ombres recalculées une image sur deux
      host!.appendChild(renderer.domElement);

      const scene = new THREE.Scene();
      const camera = new THREE.PerspectiveCamera(34, 1, .1, 80); camera.position.set(0, 1.1, 14.5); camera.lookAt(0, 0, 0);
      const generator = new THREE.PMREMGenerator(renderer); const room = new RoomEnvironment();
      const environment = generator.fromScene(room, .04); scene.environment = environment.texture; scene.environmentIntensity = .55;
      room.dispose(); generator.dispose();
      scene.add(new THREE.HemisphereLight(0xffffff, 0xbfe3fb, 1.15));
      const sun = new THREE.DirectionalLight(0xfff6e0, 2.6); sun.position.set(-5, 9, 8); sun.castShadow = true;
      sun.shadow.mapSize.setScalar(1024); sun.shadow.normalBias = .03; sun.shadow.radius = 4;
      Object.assign(sun.shadow.camera, { left: -9, right: 9, top: 8, bottom: -8, near: 1, far: 34 }); scene.add(sun);

      const geometry = chamferBox(THREE, .09);
      const material = new THREE.MeshStandardMaterial({ roughness: .26, metalness: .02 });
      const cubes = new THREE.InstancedMesh(geometry, material, COUNT);
      cubes.castShadow = cubes.receiveShadow = true; cubes.frustumCulled = false;
      cubes.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(COUNT * 3), 3);
      const group = new THREE.Group(); group.add(cubes); scene.add(group);
      const floorMaterial = new THREE.ShadowMaterial({ color: 0x1069a3, opacity: .2 });
      const floor = new THREE.Mesh(new THREE.PlaneGeometry(60, 40), floorMaterial); floor.rotation.x = -Math.PI / 2; floor.position.y = -3.2; floor.receiveShadow = true; scene.add(floor);

      // Données par cube : retard, axe de rotation, dispersion, ressort (décalage + vitesse).
      const delay = new Float32Array(COUNT), axis = new Float32Array(COUNT * 3), drift = new Float32Array(COUNT * 3);
      const offset = new Float32Array(COUNT * 3), velocity = new Float32Array(COUNT * 3);
      for (let i = 0; i < COUNT; i++) {
        delay[i] = hash(i + 7) * .6 + (i / COUNT) * .4;
        const a = hash(i + 19) * 6.283, u = hash(i + 29) * 2 - 1, s = Math.sqrt(1 - u * u);
        axis.set([s * Math.cos(a), u, s * Math.sin(a)], i * 3);
        drift.set([(hash(i + 41) - .5) * 5, (hash(i + 43) - .5) * 4, (hash(i + 47) - .5) * 5], i * 3);
        if (!reduced) offset.set([(hash(i + 53) - .5) * 34, (hash(i + 59) - .5) * 24, (hash(i + 61) - .3) * 16], i * 3); // entrée : les cubes arrivent de partout
      }

      const quality = adaptiveQuality(renderer, 1.25, () => { sun.castShadow = false; });
      let width = 1, height = 1, fit = 1, shiftX = 0, liftY = 0;
      const resize = () => {
        width = host!.clientWidth; height = host!.clientHeight;
        renderer.setSize(width, height); camera.aspect = width / height; camera.updateProjectionMatrix();
        const viewH = 2 * 14.5 * Math.tan(THREE.MathUtils.degToRad(17)), viewW = viewH * camera.aspect;
        const wide = width >= 768;
        fit = Math.min(1, viewW / (wide ? 11.5 : 8.6)); shiftX = wide ? viewW * .22 : 0; liftY = wide ? 0 : 1.15;
      };
      resize();
      const observer = new ResizeObserver(resize); observer.observe(host!);

      const pointer = new THREE.Vector2(9, 9), ray = new THREE.Raycaster(), hit = new THREE.Vector3(99, 99, 0), local = new THREE.Vector3(99, 99, 0);
      const front = new THREE.Plane(new THREE.Vector3(0, 0, 1), 0), ground = new THREE.Plane(new THREE.Vector3(0, 1, 0), 2.4);
      let lean = 0, tip = 0, active = false;
      const locate = () => { ray.setFromCamera(pointer, camera); if (ray.ray.intersectPlane(state.m > 3.6 ? ground : front, hit)) local.copy(hit); group.worldToLocal(local); };
      const move = (e: PointerEvent) => { const r = host!.getBoundingClientRect(); pointer.set(((e.clientX - r.left) / r.width) * 2 - 1, 1 - ((e.clientY - r.top) / r.height) * 2); active = true; };
      const leave = () => { active = false; };
      const burst = (e: PointerEvent) => {
        if (reduced || (e.target as HTMLElement).closest("a")) return;
        move(e); locate();
        const d = new THREE.Vector3();
        for (let i = 0; i < COUNT; i++) {
          d.set(current[i * 3] - local.x, current[i * 3 + 1] - local.y, current[i * 3 + 2] - local.z + .4);
          const distance = d.length(); const power = (.85 / (1 + distance * distance * .35)) * (.6 + hash(i + 71) * .8);
          d.normalize().multiplyScalar(power);
          velocity[i * 3] += d.x; velocity[i * 3 + 1] += d.y + power * .25; velocity[i * 3 + 2] += d.z + power * .5;
        }
        if (e.pointerType !== "mouse") active = false;
      };
      stage!.addEventListener("pointermove", move); stage!.addEventListener("pointerleave", leave); stage!.addEventListener("click", burst as EventListener);

      const current = new Float32Array(COUNT * 3), matrices = cubes.instanceMatrix.array as Float32Array, colors = cubes.instanceColor.array as Float32Array;
      const quaternion = new THREE.Quaternion(), vAxis = new THREE.Vector3(), vPos = new THREE.Vector3(), vScale = new THREE.Vector3(), matrix = new THREE.Matrix4();
      let frame = 0, last = performance.now(), visible = true, paintedAt = -1, tick = 0;

      const draw = (now: number) => {
        frame = requestAnimationFrame(draw);
        if (!visible || document.hidden) { last = now; return; }
        const dt = Math.min(2, (now - last) / 16.67); last = now; const t = now / 1000;
        const from = Math.min(3, Math.floor(state.m)), k = state.m - from; const A = shapes[from], B = shapes[from + 1];
        const wave = smooth(3.1, 4, state.m);

        lean += ((active ? pointer.x : 0) - lean) * .05 * dt; tip += ((active ? pointer.y : 0) - tip) * .05 * dt;
        const calm = reduced ? 0 : 1 - wave;
        const s = fit + (1 - fit) * wave; group.scale.setScalar(s);
        group.position.set(state.side * shiftX, (liftY + (state.m < 1 ? (1 - state.m) * .95 : 0)) * (1 - wave), 0);
        group.rotation.y = (Math.sin(t * .5) * .22 + lean * .4) * calm; group.rotation.x = -tip * .18 * calm;
        floorMaterial.opacity = .2 * (1 - wave);
        camera.position.y = 1.1 + wave * 2.2; camera.lookAt(0, wave * .9, 0);
        group.updateMatrixWorld(); if (active) locate();

        const repel = active && !reduced ? 1 : 0, reach = wave > .5 ? 2.6 : 1.35; const damping = Math.pow(.86, dt), spring = .03 * dt;
        for (let i = 0; i < COUNT; i++) {
          const a = i * 3; const e = smooth(0, 1, clamp01(k * 1.7 - delay[i] * .7)); const air = Math.sin(e * Math.PI);
          let x = A.positions[a] + (B.positions[a] - A.positions[a]) * e, y = A.positions[a + 1] + (B.positions[a + 1] - A.positions[a + 1]) * e, z = A.positions[a + 2] + (B.positions[a + 2] - A.positions[a + 2]) * e;
          if (air > .001 && !reduced) { // en vol : tourbillon autour de l'axe vertical + dispersion
            const swirl = air * 1.5, c = Math.cos(swirl), n = Math.sin(swirl), grow = 1 + air * .3;
            const rx = (x * c + z * n) * grow, rz = (-x * n + z * c) * grow; x = rx + drift[a] * air; y += drift[a + 1] * air; z = rz + drift[a + 2] * air;
          }
          if (wave > 0 && !reduced) y += (Math.sin(x * .55 + t * 1.3) * .42 + Math.cos(z * .6 - t) * .34) * wave * e;

          let ox = offset[a], oy = offset[a + 1], oz = offset[a + 2];
          if (repel) {
            const dx = x + ox - local.x, dy = y + oy - local.y, dz = (z + oz - local.z) * .6; const d2 = dx * dx + dy * dy + dz * dz;
            if (d2 < reach * reach) { const d = Math.sqrt(d2) + .001, f = (1 - d / reach) * .05 * dt; velocity[a] += (dx / d) * f; velocity[a + 1] += (dy / d) * f; velocity[a + 2] += (dz / d) * f + f * .5; }
          }
          velocity[a] = (velocity[a] - ox * spring) * damping; velocity[a + 1] = (velocity[a + 1] - oy * spring) * damping; velocity[a + 2] = (velocity[a + 2] - oz * spring) * damping;
          offset[a] = ox += velocity[a] * dt; offset[a + 1] = oy += velocity[a + 1] * dt; offset[a + 2] = oz += velocity[a + 2] * dt;
          // Ressort au repos : remis à zéro net, sinon des nombres minuscules ralentissent tout le calcul.
          const still = Math.abs(ox) + Math.abs(oy) + Math.abs(oz) < .0005 && Math.abs(velocity[a]) + Math.abs(velocity[a + 1]) + Math.abs(velocity[a + 2]) < .0005;
          if (still) offset[a] = offset[a + 1] = offset[a + 2] = velocity[a] = velocity[a + 1] = velocity[a + 2] = ox = oy = oz = 0;
          x += ox; y += oy; z += oz; current[a] = x; current[a + 1] = y; current[a + 2] = z;

          const size = A.scales[i] + (B.scales[i] - A.scales[i]) * e;
          if (still && (e === 0 || e === 1)) { // cube posé : ni rotation ni élan, la matrice s'écrit directement
            const m = i * 16; matrices[m] = matrices[m + 5] = matrices[m + 10] = size; matrices[m + 15] = 1;
            matrices[m + 1] = matrices[m + 2] = matrices[m + 3] = matrices[m + 4] = matrices[m + 6] = matrices[m + 7] = matrices[m + 8] = matrices[m + 9] = matrices[m + 11] = 0;
            matrices[m + 12] = x; matrices[m + 13] = y; matrices[m + 14] = z;
          } else {
          const turn = e * Math.PI * 2 + Math.min(3, Math.sqrt(ox * ox + oy * oy + oz * oz)) * 1.6;
          quaternion.setFromAxisAngle(vAxis.set(axis[a], axis[a + 1], axis[a + 2]), turn);
          matrix.compose(vPos.set(x, y, z), quaternion, vScale.setScalar(size)); matrix.toArray(matrices, i * 16);
          }
          if (paintedAt !== state.m) for (let c = 0; c < 3; c++) { const ca = A.colors[a + c], cb = B.colors[a + c], v = ca + (cb - ca) * e; colors[a + c] = v * v; } // ≈ sRGB → linéaire
        }
        cubes.instanceMatrix.needsUpdate = true;
        if (paintedAt !== state.m) { cubes.instanceColor!.needsUpdate = true; paintedAt = state.m; }
        renderer.shadowMap.needsUpdate = tick++ % 2 === 0; quality(now);
        renderer.render(scene, camera);
      };
      const watcher = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; }); watcher.observe(host!);
      frame = requestAnimationFrame(draw); host!.dataset.scene = "webgl"; ScrollTrigger.refresh();

      stop = () => {
        cancelAnimationFrame(frame); watcher.disconnect(); observer.disconnect();
        stage!.removeEventListener("pointermove", move); stage!.removeEventListener("pointerleave", leave); stage!.removeEventListener("click", burst as EventListener);
        geometry.dispose(); material.dispose(); floor.geometry.dispose(); floorMaterial.dispose(); cubes.dispose(); environment.dispose(); renderer.dispose(); renderer.domElement.remove();
      };
    }
    const start = () => { initialize().catch((error) => { console.error("[CubeMorph]", error); if (!disposed) host.dataset.scene = "fallback"; }); };
    const near = new IntersectionObserver(([entry]) => { if (entry.isIntersecting) { near.disconnect(); start(); } }, { rootMargin: "100% 0px" });
    if (home) near.observe(stage); else start();
    return () => { disposed = true; near.disconnect(); stop(); context.revert(); };
  }, [home]);

  return (
    <div ref={stageRef} className={`relative ${home ? "h-[650vh]" : "h-[900vh]"}`}>
      <div data-sky="" className="sticky top-0 h-[100svh] cursor-pointer overflow-hidden" style={{ backgroundColor: SKIES[0] }}>
        <div aria-hidden="true" className="absolute inset-0 bg-[radial-gradient(ellipse_60%_55%_at_50%_42%,rgba(255,255,255,.95),transparent_75%)]" />
        <div ref={hostRef} aria-hidden="true" className="absolute inset-0" />
        {CHAPTERS.map((c, i) => (
          <div key={c.tag} data-chapter="" className={`pointer-events-none absolute inset-0 mx-auto flex max-w-[1500px] flex-col px-6 [perspective:900px] sm:px-12 ${SIDE[c.side]} ${i === 4 ? "!justify-start !pb-0 pt-[20svh]" : ""}`} style={i ? { visibility: "hidden" } : undefined}>
            <p data-rest="" className="rounded-full bg-white/85 px-4 py-1.5 text-sm font-semibold text-brand-700">{home && i === 0 ? "Touchez, c'est vivant" : c.tag}</p>
            <h2 data-title="" className={`mt-4 font-extrabold leading-[.95] tracking-[-.05em] text-[#0c2a45] ${c.side === "center" ? "text-[clamp(2.4rem,6.4vw,6.2rem)]" : "max-w-[9ch] text-[clamp(2.8rem,7.4vw,7.4rem)]"}`}>{c.title}</h2>
            {c.text && <p data-rest="" className="mt-4 max-w-[34ch] text-lg leading-7 text-[#0c2a45]/80">{c.text}</p>}
            {i === 4 && <Link data-rest="" href="/#formations" className="pointer-events-auto mt-8 rounded-full bg-brand-600 px-8 py-4 text-lg font-bold text-white shadow-[0_18px_44px_-12px_rgba(18,131,200,.9)] transition hover:scale-105 hover:bg-brand-700">Découvrir les formations</Link>}
          </div>
        ))}
      </div>
      {home && <><div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 h-40 bg-linear-to-b from-slate-50 to-transparent" /><div aria-hidden="true" className="pointer-events-none absolute inset-x-0 bottom-0 h-24 bg-linear-to-t from-slate-50 to-transparent" /></>}
    </div>
  );
}
