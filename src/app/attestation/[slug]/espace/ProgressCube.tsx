"use client";

import { useEffect, useRef, useState } from "react";
import { Icon } from "../ui-base";

type Mesh = import("three").Mesh;
export type Step = { title: string; detail: string; done: boolean };

// Le parcours du membre sous forme de cube 3×3×3 : un étage = une étape.
// Les étages acquis sont emboîtés ; les blocs de ceux qui restent flottent au-dessus.
// Survoler (ou toucher) une étape fait pivoter son étage ; on peut tourner le cube à la main.
export function ProgressCube({ steps }: { steps: Step[] }) {
  const hostRef = useRef<HTMLDivElement>(null);
  const [focus, setFocus] = useState<number | null>(null);
  const live = useRef({ done: steps.map((s) => s.done), focus });
  const doneKey = steps.map((s) => (s.done ? 1 : 0)).join("");
  useEffect(() => {
    live.current = { done: [...doneKey].map((c) => c === "1"), focus };
  }, [doneKey, focus]);

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;
    let disposed = false;
    let cleanup = () => {};
    async function initialize() {
      const [THREE, { RoundedBoxGeometry }, { RoomEnvironment }] = await Promise.all([
        import("three"),
        import("three/addons/geometries/RoundedBoxGeometry.js"),
        import("three/addons/environments/RoomEnvironment.js"),
      ]);
      if (disposed) return;
      const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: "low-power" });
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
      renderer.toneMapping = THREE.NeutralToneMapping;
      host!.appendChild(renderer.domElement);

      const scene = new THREE.Scene();
      const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 60);
      const generator = new THREE.PMREMGenerator(renderer);
      const room = new RoomEnvironment();
      const environment = generator.fromScene(room, 0.03);
      scene.environment = environment.texture;
      scene.environmentIntensity = 0.95;
      room.dispose();
      generator.dispose();
      scene.add(new THREE.HemisphereLight(0xffffff, 0xa9d9f7, 1.1));
      const sun = new THREE.DirectionalLight(0xffffff, 2);
      sun.position.set(-6, 10, 8);
      scene.add(sun);

      const lacquer = (color: number) =>
        new THREE.MeshPhysicalMaterial({ color, roughness: 0.18, clearcoat: 1, clearcoatRoughness: 0.06 });
      // Étage du bas bleu, milieu blanc, sommet jaune.
      const palettes = [
        [lacquer(0x1283c8), lacquer(0x1c9ce5)],
        [lacquer(0xffffff), lacquer(0x8fd2f8)],
        [lacquer(0xffc93c), lacquer(0xffd970)],
      ];
      const geometry = new RoundedBoxGeometry(0.94, 0.94, 0.94, 4, 0.11);
      const cube = new THREE.Group();
      scene.add(cube);
      const layers = palettes.map((palette, y) => {
        const group = new THREE.Group();
        const blocks: { mesh: Mesh; x: number; z: number; seed: number }[] = [];
        for (let x = -1; x <= 1; x++)
          for (let z = -1; z <= 1; z++) {
            const mesh = new THREE.Mesh(geometry, palette[(x + z + y + 4) % 2]);
            group.add(mesh);
            blocks.push({ mesh, x, z, seed: blocks.length });
          }
        cube.add(group);
        return { group, blocks, open: live.current.done[y] ? 0 : 1 };
      });

      let frame = 0, visible = true, angle = 0.7, speed = 0, dragging = false, lastX = 0, last = performance.now();
      const draw = (now: number) => {
        frame = requestAnimationFrame(draw);
        if (document.hidden || !visible) { last = now; return; }
        const dt = Math.min(0.05, (now - last) / 1000);
        last = now;
        const sec = still ? 0 : now / 1000;
        const ease = (rate: number) => (still ? 1 : 1 - Math.exp(-rate * dt));
        const { done, focus: f } = live.current;

        if (!dragging) { angle += speed + (still ? 0 : dt * 0.16); speed *= 0.94; }
        cube.rotation.y = angle;
        cube.position.y = Math.sin(sec * 0.8) * 0.06 - 0.35;

        layers.forEach((layer, y) => {
          layer.open += ((done[y] ? 0 : 1) - layer.open) * ease(2.6);
          const o = layer.open;
          const spread = f === null || f === y ? 0 : Math.sign(y - f) * 0.32;
          layer.group.position.y += (y - 1 + spread - layer.group.position.y) * ease(8);
          layer.group.rotation.y += ((f === y ? Math.PI / 4 : 0) - layer.group.rotation.y) * ease(7);
          for (const { mesh, x, z, seed } of layer.blocks) {
            mesh.position.set(
              x * (1 + o * 0.5),
              o * (0.75 + (seed % 3) * 0.3 + Math.sin(sec * 0.9 + seed * 1.7) * 0.14),
              z * (1 + o * 0.5),
            );
            mesh.rotation.set(o * (0.3 * Math.sin(sec * 0.5 + seed)), o * seed * 0.35, o * (0.3 * Math.cos(sec * 0.4 + seed)));
            mesh.scale.setScalar(1 - o * 0.34);
          }
        });
        renderer.render(scene, camera);
      };

      const resize = () => {
        const w = host!.clientWidth, h = host!.clientHeight;
        if (!w || !h) return;
        renderer.setSize(w, h);
        camera.aspect = w / h;
        const distance = Math.max(12, 12 / Math.min(1, camera.aspect));
        camera.position.set(0, distance * 0.42, distance * 0.91);
        camera.lookAt(0, 0.15, 0);
        camera.updateProjectionMatrix();
      };
      const down = (e: PointerEvent) => { dragging = true; speed = 0; lastX = e.clientX; host!.setPointerCapture(e.pointerId); };
      const move = (e: PointerEvent) => { if (!dragging) return; speed = (e.clientX - lastX) * 0.01; angle += speed; lastX = e.clientX; };
      const up = () => { dragging = false; };
      const sizes = new ResizeObserver(resize);
      sizes.observe(host!);
      const views = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; });
      views.observe(host!);
      host!.addEventListener("pointerdown", down);
      host!.addEventListener("pointermove", move);
      host!.addEventListener("pointerup", up);
      host!.addEventListener("pointercancel", up);
      resize();
      frame = requestAnimationFrame(draw);
      cleanup = () => {
        cancelAnimationFrame(frame);
        sizes.disconnect();
        views.disconnect();
        host!.removeEventListener("pointerdown", down);
        host!.removeEventListener("pointermove", move);
        host!.removeEventListener("pointerup", up);
        host!.removeEventListener("pointercancel", up);
        geometry.dispose();
        palettes.flat().forEach((m) => m.dispose());
        environment.dispose();
        renderer.dispose();
        renderer.domElement.remove();
      };
    }
    // Sans WebGL, la liste des étapes suffit à comprendre où on en est.
    initialize().catch((error) => console.error("[ProgressCube]", error));
    return () => { disposed = true; cleanup(); };
  }, []);

  return (
    <div className="flex h-full flex-col">
      <div ref={hostRef} aria-hidden="true" className="h-72 cursor-grab touch-pan-y active:cursor-grabbing sm:h-96 xl:h-auto xl:min-h-80 xl:flex-1" />
      <ol className="grid gap-1.5 sm:grid-cols-3">
        {steps.map((s, i) => (
          <li
            key={s.title}
            onPointerEnter={() => setFocus(i)}
            onPointerLeave={() => setFocus(null)}
            className="flex items-center gap-3 rounded-2xl bg-white/70 px-3.5 py-3 transition-colors hover:bg-white"
          >
            <span className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-xs font-bold ${s.done ? "bg-[#0c2a45] text-white" : "border-2 border-dashed border-[#0c2a45]/40 text-[#0c2a45]"}`}>
              {s.done ? <Icon name="check" className="h-4 w-4" /> : i + 1}
            </span>
            <span className="min-w-0 leading-tight">
              <span className="block text-sm font-semibold">{s.title}</span>
              <span className="text-xs text-slate-600">{s.detail}</span>
            </span>
            <span className="sr-only">{s.done ? "Étape terminée" : "Étape à venir"}</span>
          </li>
        ))}
      </ol>
    </div>
  );
}
