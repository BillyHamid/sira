"use client";

import { useEffect, useRef } from "react";
import { adaptiveQuality } from "./proposals/threeKit";

type Mesh = import("three").Mesh;

// Proposition A — ciel de cubes laqués (WebGL, fond transparent).
// p = 0 : une volée de cubes flotte dans le ciel et suit le pointeur.
// p ≈ .4 : ils s'assemblent en un grand cube. p > .5 : les tranches du haut et du bas
// pivotent. Tout est une fonction pure de p (le défilement), donc réversible dans les deux sens.
// La progression p est lue sur l'élément parent [data-stage] (publié par ScrollStage).

const hash = (n: number) => Math.abs(Math.sin(n * 12.9898 + 78.233) * 43758.5453) % 1;
const clamp01 = (x: number) => Math.min(1, Math.max(0, x));
const smooth = (a: number, b: number, x: number) => { const t = clamp01((x - a) / (b - a)); return t * t * (3 - 2 * t); };
const easeOutBack = (p: number) => { const c = 1.2; const x = p - 1; return 1 + (c + 1) * x * x * x + c * x * x; };

export function CubeSky() {
  const hostRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;
    let disposed = false;
    let cleanup = () => {};
    // Avec le loader, les cubes attendent que le rideau se lève pour entrer en scène.
    let introStart = document.querySelector(".home-intro") ? Infinity : performance.now();
    const reveal = () => { introStart = Math.min(introStart, performance.now()); };
    window.addEventListener("box-scene-reveal", reveal);
    async function initialize() {
      const [THREE, { RoundedBoxGeometry }, { RoomEnvironment }] = await Promise.all([
        import("three"), import("three/addons/geometries/RoundedBoxGeometry.js"), import("three/addons/environments/RoomEnvironment.js"),
      ]);
      if (disposed) return;
      const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
      const small = window.innerWidth < 700;
      const stage = host!.closest("[data-stage]") as HTMLElement | null;

      const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: "low-power" });
      const quality = adaptiveQuality(renderer, small ? 1.5 : 1.25, () => {});
      renderer.toneMapping = THREE.NeutralToneMapping;
      renderer.toneMappingExposure = 1;
      renderer.setClearColor(0x000000, 0);
      host!.appendChild(renderer.domElement);

      const scene = new THREE.Scene();
      const camera = new THREE.PerspectiveCamera(36, 1, .1, 100);
      const generator = new THREE.PMREMGenerator(renderer);
      const room = new RoomEnvironment();
      const environment = generator.fromScene(room, .03);
      scene.environment = environment.texture; scene.environmentIntensity = .95;
      room.dispose(); generator.dispose();
      scene.add(new THREE.HemisphereLight(0xffffff, 0xa9d9f7, 1.1));
      const sun = new THREE.DirectionalLight(0xffffff, 2); sun.position.set(-6, 10, 8); scene.add(sun);
      const fill = new THREE.DirectionalLight(0x9bd6ff, 1.1); fill.position.set(7, 2, 4); scene.add(fill);

      const lacquer = (color: number, rough = .2) => new THREE.MeshPhysicalMaterial({ color, roughness: rough, clearcoat: 1, clearcoatRoughness: .06, envMapIntensity: 1.05 });
      const materials = [lacquer(0xffffff, .16), lacquer(0x1c9ce5, .18), lacquer(0x8fd2f8, .18), lacquer(0xffc93c, .2), lacquer(0xffffff, .16), lacquer(0x1283c8, .2)];
      const bigGeometry = new RoundedBoxGeometry(.94, .94, .94, 4, .11);
      const confettiGeometry = new RoundedBoxGeometry(1, 1, 1, 3, .16);

      const monument = new THREE.Group(); scene.add(monument);
      const blocks: Mesh[] = []; const homes: import("three").Vector3[] = []; const starts: import("three").Vector3[] = []; const spins: import("three").Vector3[] = [];
      let index = 0;
      for (let x = -1; x <= 1; x++) for (let y = -1; y <= 1; y++) for (let z = -1; z <= 1; z++) {
        if (x === 0 && y === 0 && z === 0) continue;
        const r = hash(index + 3);
        const block = new THREE.Mesh(bigGeometry, materials[r < .34 ? 0 : r < .6 ? 1 : r < .8 ? 2 : r < .9 ? 3 : 5]);
        homes.push(new THREE.Vector3(x, y, z));
        starts.push(new THREE.Vector3((hash(index + 11) - .5) * 15 + (small ? 0 : 3), (hash(index + 23) - .5) * 9, (hash(index + 37) - .5) * 8 - 1));
        spins.push(new THREE.Vector3(hash(index + 5) * 6, hash(index + 9) * 6, hash(index + 13) * 6));
        monument.add(block); blocks.push(block); index++;
      }

      // Petits cubes qui flottent en permanence autour (le « ciel »).
      const CONFETTI = small ? 16 : 30;
      const confetti: { mesh: Mesh; base: import("three").Vector3; s: number; phase: number; depth: number }[] = [];
      for (let i = 0; i < CONFETTI; i++) {
        const mesh = new THREE.Mesh(confettiGeometry, materials[Math.floor(hash(i + 70) * materials.length)]);
        const s = .22 + hash(i + 90) * .42;
        const base = new THREE.Vector3((hash(i + 110) - .5) * 22 + (small ? 0 : 3.5), (hash(i + 130) - .5) * 12, -4 + hash(i + 150) * 7);
        mesh.scale.setScalar(s); scene.add(mesh);
        confetti.push({ mesh, base, s, phase: hash(i + 170) * 6.28, depth: (base.z + 4) / 7 });
      }

      // Ombre douce sous le cube.
      const shadowCanvas = document.createElement("canvas"); shadowCanvas.width = shadowCanvas.height = 128;
      const sctx = shadowCanvas.getContext("2d")!;
      const grd = sctx.createRadialGradient(64, 64, 0, 64, 64, 64);
      grd.addColorStop(0, "rgba(18,80,130,.42)"); grd.addColorStop(1, "rgba(18,80,130,0)");
      sctx.fillStyle = grd; sctx.fillRect(0, 0, 128, 128);
      const shadowTexture = new THREE.CanvasTexture(shadowCanvas);
      const shadowMaterial = new THREE.MeshBasicMaterial({ map: shadowTexture, transparent: true, depthWrite: false });
      const shadow = new THREE.Mesh(new THREE.CircleGeometry(3.6, 40), shadowMaterial);
      shadow.rotation.x = -Math.PI / 2; scene.add(shadow);

      let pointerX = 0, pointerY = 0, cx = 0, cy = 0, ps = reduced.matches ? .45 : 0, frame = 0, visible = true;
      const t0 = performance.now();
      const resize = () => {
        const w = host!.clientWidth, h = host!.clientHeight;
        renderer.setSize(w, h); camera.aspect = w / h;
        if (w / h > 1.25) camera.setViewOffset(w, h, -w * .25, 0, w, h);
        else if (w / h < 1) camera.setViewOffset(w, h, 0, -h * .2, w, h);
        else camera.clearViewOffset();
        camera.updateProjectionMatrix();
      };
      const pointer = (e: PointerEvent) => { const r = host!.getBoundingClientRect(); pointerX = (e.clientX - r.left) / r.width - .5; pointerY = (e.clientY - r.top) / r.height - .5; };

      const draw = (time: number) => {
        frame = requestAnimationFrame(draw);
        if (document.hidden || !visible) return;
        const sec = (time - t0) / 1000;
        const target = reduced.matches ? .45 : parseFloat(stage?.style.getPropertyValue("--p") || "0") || 0;
        ps += (target - ps) * .09;
        cx += (pointerX - cx) * .05; cy += (pointerY - cy) * .05;

        const intro = reduced.matches ? 1 : clamp01((time - introStart) / 1300);
        const e = smooth(.04, .4, ps);
        const twistTop = smooth(.5, .64, ps) * (Math.PI / 2) - smooth(.84, .96, ps) * (Math.PI / 2);
        const twistBottom = -smooth(.66, .8, ps) * (Math.PI / 2);

        blocks.forEach((b, i) => {
          const home = homes[i];
          let hx = home.x, hz = home.z, spinY = 0;
          const angle = home.y > .5 ? twistTop : home.y < -.5 ? twistBottom : 0;
          if (angle) { hx = home.x * Math.cos(angle) + home.z * Math.sin(angle); hz = -home.x * Math.sin(angle) + home.z * Math.cos(angle); spinY = angle; }
          const k = easeOutBack(e);
          const bob = reduced.matches ? 0 : Math.sin(sec * .9 + i) * .45 * (1 - e);
          b.position.set(
            starts[i].x * (1 - k) + hx * k + (1 - e) * cx * 1.4,
            starts[i].y * (1 - k) + home.y * k + bob - (1 - intro) * 6 * (1 - e),
            starts[i].z * (1 - k) + hz * k,
          );
          b.rotation.set(spins[i].x * (1 - k) + (reduced.matches ? 0 : sec * .25 * (1 - e)), spins[i].y * (1 - k) + spinY * e, spins[i].z * (1 - k));
          b.scale.setScalar(.65 + .35 * Math.min(1, k) + (1 - e) * .15);
        });

        monument.rotation.y = .55 + ps * Math.PI * 1.15 + (reduced.matches ? 0 : cx * .5);
        monument.rotation.x = .12 + (reduced.matches ? 0 : cy * .25);
        monument.position.y = Math.sin(sec * .8) * (reduced.matches ? 0 : .12);
        const shrink = 1 - smooth(.9, 1, ps) * .1;
        monument.scale.setScalar(shrink);

        shadow.position.set(0, -2.75, 0);
        shadow.scale.setScalar(.35 + e * .9);
        shadowMaterial.opacity = e * .9;

        confetti.forEach((c, i) => {
          c.mesh.position.set(
            c.base.x + Math.sin(sec * .35 + c.phase) * .5 - cx * (1.5 + c.depth * 3),
            c.base.y + Math.cos(sec * .5 + c.phase) * .45 - ps * 1.5 * c.depth + cy * (1 + c.depth * 2),
            c.base.z,
          );
          c.mesh.rotation.set(sec * .22 + i, sec * .28 + i * .5, sec * .1);
        });

        camera.position.set(0, 1.8, small ? 22 : 15.5);
        camera.lookAt(0, 0, 0);
        quality(time);
        renderer.render(scene, camera);
      };

      const observer = new IntersectionObserver(([en]) => { visible = en.isIntersecting; }, { threshold: .01 }); observer.observe(host!);
      resize(); frame = requestAnimationFrame(draw); host!.dataset.scene = "webgl";
      window.addEventListener("resize", resize); host!.addEventListener("pointermove", pointer);
      cleanup = () => {
        cancelAnimationFrame(frame); observer.disconnect();
        window.removeEventListener("resize", resize); host!.removeEventListener("pointermove", pointer);
        scene.traverse((o) => { const m = o as Mesh; m.geometry?.dispose(); const mat = m.material; if (Array.isArray(mat)) mat.forEach((x) => x.dispose()); else mat?.dispose(); });
        shadowTexture.dispose(); environment.dispose(); renderer.dispose(); renderer.domElement.remove();
      };
    }
    initialize().catch((error) => { console.error("[CubeSky]", error); if (host && !disposed) host.dataset.scene = "fallback"; });
    return () => { disposed = true; window.removeEventListener("box-scene-reveal", reveal); cleanup(); };
  }, []);
  return <div ref={hostRef} aria-hidden="true" className="absolute inset-0" />;
}
