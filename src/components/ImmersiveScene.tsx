"use client";

import { useEffect, useRef } from "react";

type Mesh = import("three").Mesh;
type Group = import("three").Group;

// Hero 3D : un cube « puzzle » aux couleurs de la marque, suspendu au-dessus d'un
// paysage nocturne. Au chargement les 26 blocs s'assemblent, puis des tranches du
// cube pivotent en continu. Éclairage bleu nuit + halo azur sous le cube.
// Dégradé gracieusement : mouvement réduit => cube assemblé et immobile.

// Pseudo-aléa déterministe (pas de Math.random : rendu stable d'un chargement à l'autre).
const hash = (n: number) => Math.abs(Math.sin(n * 12.9898 + 78.233) * 43758.5453) % 1;
const easeOutBack = (p: number) => { const c = 1.35; const x = p - 1; return 1 + (c + 1) * x * x * x + c * x * x; };
const easeInOutCubic = (p: number) => (p < .5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2);

const ASSEMBLE_DELAY = .9; // s : décalage max entre blocs
const ASSEMBLE_DURATION = 1.5; // s : durée de vol d'un bloc

export function ImmersiveScene() {
  const hostRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;
    let disposed = false;
    let cleanup = () => {};
    async function initialize() {
      const [THREE, { RoundedBoxGeometry }, { ImprovedNoise }, { RoomEnvironment }] = await Promise.all([
        import("three"), import("three/addons/geometries/RoundedBoxGeometry.js"),
        import("three/addons/math/ImprovedNoise.js"), import("three/addons/environments/RoomEnvironment.js"),
      ]);
      if (disposed) return;
      const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
      const small = window.innerWidth < 700;

      const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false, powerPreference: "low-power" });
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, small ? 1.25 : 1.5));
      renderer.shadowMap.enabled = true;
      renderer.shadowMap.type = THREE.PCFShadowMap;
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
      renderer.toneMappingExposure = 1.05;
      host!.appendChild(renderer.domElement);

      const scene = new THREE.Scene();
      scene.background = new THREE.Color("#07121f");
      scene.fog = new THREE.FogExp2("#0a1b2e", .024);
      const camera = new THREE.PerspectiveCamera(43, 1, .1, 140);

      const generator = new THREE.PMREMGenerator(renderer);
      const room = new RoomEnvironment();
      const environment = generator.fromScene(room, .04);
      scene.environment = environment.texture;
      room.dispose(); generator.dispose();

      // --- Lumières : bleu nuit + rim azur + halo sous le cube ---
      scene.add(new THREE.HemisphereLight(0x7fb8ff, 0x0a1624, .55));
      const sun = new THREE.DirectionalLight(0xd6e9ff, 2.4);
      sun.position.set(-9, 12, 6); sun.castShadow = true;
      sun.shadow.mapSize.set(1024, 1024);
      sun.shadow.camera.left = -9; sun.shadow.camera.right = 9;
      sun.shadow.camera.top = 9; sun.shadow.camera.bottom = -9;
      sun.shadow.normalBias = .035; sun.shadow.bias = -.0002;
      scene.add(sun);
      const rim = new THREE.DirectionalLight(0x45afec, 4); rim.position.set(7, 6, -9); scene.add(rim);
      const underglow = new THREE.PointLight(0x2aa8f5, 70, 11, 2); underglow.position.set(.7, .2, 0); scene.add(underglow);

      // --- Paysage ---
      const noise = new ImprovedNoise();
      const elevation = (x: number, z: number) => {
        const radius = Math.hypot(x, z);
        const amplitude = THREE.MathUtils.smoothstep(radius, 3, 12);
        return amplitude * (Math.abs(noise.noise(x * .12, z * .12, 2.4)) * 5.2 + noise.noise(x * .35, z * .35, 7) * 1.15 + noise.noise(x * 1.1, z * 1.1, 3) * .27)
          + Math.max(0, radius - 10) * .09 - .2;
      };
      const terrainGeometry = new THREE.PlaneGeometry(95, 95, 220, 220);
      terrainGeometry.rotateX(-Math.PI / 2);
      const positions = terrainGeometry.attributes.position;
      for (let i = 0; i < positions.count; i++) positions.setY(i, elevation(positions.getX(i), positions.getZ(i)));
      terrainGeometry.computeVertexNormals();
      const textureCanvas = document.createElement("canvas"); textureCanvas.width = textureCanvas.height = 256;
      const textureContext = textureCanvas.getContext("2d")!;
      const image = textureContext.createImageData(256, 256);
      for (let i = 0; i < 256 * 256; i++) { const x = i % 256, y = Math.floor(i / 256); const n = 128 + noise.noise(x * .3, y * .3, 4) * 65; image.data[i * 4] = image.data[i * 4 + 1] = image.data[i * 4 + 2] = n; image.data[i * 4 + 3] = 255; }
      textureContext.putImageData(image, 0, 0);
      const texture = new THREE.CanvasTexture(textureCanvas); texture.wrapS = texture.wrapT = THREE.RepeatWrapping; texture.repeat.set(22, 22);
      const groundMaterial = new THREE.MeshStandardMaterial({ color: 0x16293f, roughness: .92, envMapIntensity: .3, bumpMap: texture, bumpScale: .3 });
      const ground = new THREE.Mesh(terrainGeometry, groundMaterial); ground.receiveShadow = true; scene.add(ground);

      const rockGeometry = new THREE.IcosahedronGeometry(1, 1);
      const rockMaterial = new THREE.MeshStandardMaterial({ color: 0x27486a, roughness: 1, envMapIntensity: .25, bumpMap: texture, bumpScale: .12, flatShading: true });
      const ROCKS = small ? 90 : 160;
      const rocks = new THREE.InstancedMesh(rockGeometry, rockMaterial, ROCKS);
      const transform = new THREE.Object3D();
      for (let i = 0; i < ROCKS; i++) {
        const angle = i * 2.39996; const radius = 4 + Math.sqrt(i) * (small ? 1.5 : 1.1);
        const x = Math.cos(angle) * radius, z = Math.sin(angle) * radius;
        const size = .12 + Math.abs(noise.noise(i * .17, 6, 2)) * .85;
        transform.position.set(x, elevation(x, z) + size * .15, z);
        transform.rotation.set(i * .38, i * .62, i * .27); transform.scale.set(size * 1.3, size * .65, size);
        transform.updateMatrix(); rocks.setMatrixAt(i, transform.matrix);
      }
      rocks.castShadow = true; rocks.receiveShadow = true; scene.add(rocks);

      // Halo azur au sol, sous le cube.
      const glowCanvas = document.createElement("canvas"); glowCanvas.width = glowCanvas.height = 256;
      const glowContext = glowCanvas.getContext("2d")!;
      const gradient = glowContext.createRadialGradient(128, 128, 0, 128, 128, 128);
      gradient.addColorStop(0, "rgba(56,176,248,.85)"); gradient.addColorStop(.35, "rgba(28,156,229,.35)"); gradient.addColorStop(1, "rgba(28,156,229,0)");
      glowContext.fillStyle = gradient; glowContext.fillRect(0, 0, 256, 256);
      const glowTexture = new THREE.CanvasTexture(glowCanvas);
      const glowMaterial = new THREE.MeshBasicMaterial({ map: glowTexture, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, fog: false });
      const glow = new THREE.Mesh(new THREE.CircleGeometry(6.5, 48), glowMaterial);
      glow.rotation.x = -Math.PI / 2; glow.position.set(.7, -.02, 0); scene.add(glow);

      // --- Cube puzzle : 26 blocs, trois teintes (clair / azur de la marque / nuit) ---
      const monument = new THREE.Group(); monument.position.set(.7, 1.4, 0); monument.rotation.y = .16; scene.add(monument);
      const blockGeometry = new RoundedBoxGeometry(.94, .94, .94, 3, .075);
      const materials = [
        new THREE.MeshPhysicalMaterial({ color: 0xdce7f3, roughness: .34, envMapIntensity: .8, clearcoat: .6, clearcoatRoughness: .2 }),
        new THREE.MeshPhysicalMaterial({ color: 0x1c9ce5, roughness: .28, emissive: 0x0a5a96, emissiveIntensity: .7, envMapIntensity: .9, clearcoat: .8, clearcoatRoughness: .15 }),
        new THREE.MeshPhysicalMaterial({ color: 0x0c1c30, roughness: .38, metalness: .35, envMapIntensity: .9, clearcoat: 1, clearcoatRoughness: .12 }),
      ];
      const blocks: Mesh[] = [];
      const homes: import("three").Vector3[] = [];
      const starts: import("three").Vector3[] = [];
      const startRotations: import("three").Euler[] = [];
      const delays: number[] = [];
      let index = 0;
      for (let x = -1; x <= 1; x++) for (let y = -1; y <= 1; y++) for (let z = -1; z <= 1; z++) {
        if (x === 0 && y === 0 && z === 0) continue;
        const r = hash(index + 1);
        const block = new THREE.Mesh(blockGeometry, materials[r < .3 ? 1 : r < .46 ? 2 : 0]);
        block.castShadow = true; block.receiveShadow = true;
        homes.push(new THREE.Vector3(x, y, z));
        starts.push(new THREE.Vector3((hash(index + 11) - .5) * 16, (hash(index + 23) - .2) * 12 + 3, (hash(index + 37) - .5) * 16));
        startRotations.push(new THREE.Euler(hash(index + 5) * 6, hash(index + 9) * 6, hash(index + 13) * 6));
        delays.push(hash(index + 17) * ASSEMBLE_DELAY);
        block.position.copy(homes[index]);
        monument.add(block); blocks.push(block);
        index++;
      }

      // Poussières lumineuses.
      const COUNT = small ? 120 : 240;
      const particleGeometry = new THREE.BufferGeometry(); const particlePositions = new Float32Array(COUNT * 3);
      for (let i = 0; i < COUNT; i++) { particlePositions[i * 3] = (hash(i + 1) - .5) * 38; particlePositions[i * 3 + 1] = .6 + hash(i + 2) * 13; particlePositions[i * 3 + 2] = (hash(i + 3) - .5) * 38; }
      particleGeometry.setAttribute("position", new THREE.BufferAttribute(particlePositions, 3));
      const particleMaterial = new THREE.PointsMaterial({ color: 0xa6dcff, size: .05, transparent: true, opacity: .75, depthWrite: false });
      const particles = new THREE.Points(particleGeometry, particleMaterial); scene.add(particles);

      // --- Animation ---
      let pointerX = 0, pointerY = 0, currentX = 0, currentY = 0, frame = 0, last = 0, visible = true, needsRender = true;
      let revealStart = performance.now() + 1100;
      let assembled = reduced.matches;
      let nextMoveAt = 0, moveCount = 0;
      let move: { pivot: Group; axis: "x" | "y" | "z"; dir: number; start: number; selected: Mesh[] } | null = null;
      const reveal = () => { revealStart = performance.now(); needsRender = true; };
      const resize = () => {
        const width = host!.clientWidth, height = host!.clientHeight;
        renderer.setSize(width, height); camera.aspect = width / height;
        // Écran large : le cube passe à droite et monte, le texte reste lisible à gauche.
        if (width / height > 1.25) camera.setViewOffset(width, height, -width * .17, height * .08, width, height);
        else if (width / height < 1) camera.setViewOffset(width, height, 0, height * .14, width, height); // portrait : cube plus haut
        else camera.clearViewOffset();
        camera.updateProjectionMatrix(); needsRender = true;
      };
      const pointer = (event: PointerEvent) => { const rect = host!.getBoundingClientRect(); pointerX = (event.clientX - rect.left) / rect.width - .5; pointerY = (event.clientY - rect.top) / rect.height - .5; };

      const startMove = (time: number) => {
        const axes = ["x", "y", "z"] as const;
        const axis = axes[Math.floor(hash(moveCount * 3 + 1) * 3)];
        const layer = Math.floor(hash(moveCount * 3 + 2) * 3) - 1;
        const dir = hash(moveCount * 3 + 3) > .5 ? 1 : -1;
        moveCount++;
        const selected = blocks.filter((b) => Math.abs(b.position[axis] - layer) < .1);
        const pivot = new THREE.Group(); monument.add(pivot);
        selected.forEach((b) => pivot.attach(b));
        move = { pivot, axis, dir, start: time, selected };
      };
      const stepMove = (time: number) => {
        if (!move) return;
        const k = Math.min((time - move.start) / 950, 1);
        move.pivot.rotation[move.axis] = move.dir * (Math.PI / 2) * easeInOutCubic(k);
        if (k < 1) return;
        move.selected.forEach((b) => { monument.attach(b); b.position.set(Math.round(b.position.x), Math.round(b.position.y), Math.round(b.position.z)); });
        monument.remove(move.pivot);
        move = null; nextMoveAt = time + 900 + hash(moveCount + 40) * 900;
      };

      const draw = (time: number) => {
        frame = requestAnimationFrame(draw);
        if (document.hidden || !visible || time - last < 33) return;
        if (reduced.matches && !needsRender) return;
        last = time;
        currentX += (pointerX - currentX) * .035; currentY += (pointerY - currentY) * .035;
        const seconds = (time - revealStart) / 1000;

        // Assemblage des blocs.
        if (!assembled) {
          blocks.forEach((b, i) => {
            const p = THREE.MathUtils.clamp((seconds - delays[i]) / ASSEMBLE_DURATION, 0, 1);
            const e = easeOutBack(p);
            b.position.lerpVectors(starts[i], homes[i], e);
            b.rotation.set(startRotations[i].x * (1 - e), startRotations[i].y * (1 - e), startRotations[i].z * (1 - e));
            b.scale.setScalar(.35 + .65 * Math.min(e, 1));
          });
          if (seconds >= ASSEMBLE_DELAY + ASSEMBLE_DURATION) {
            blocks.forEach((b, i) => { b.position.copy(homes[i]); b.rotation.set(0, 0, 0); b.scale.setScalar(1); });
            assembled = true; nextMoveAt = time + 700;
          }
        } else if (!reduced.matches) {
          if (move) stepMove(time); else if (time >= nextMoveAt) startMove(time);
        }

        // Halo qui respire + rotation du cube avec le pointeur.
        glowMaterial.opacity = reduced.matches ? .85 : .75 + Math.sin(time * .0016) * .2;
        underglow.intensity = reduced.matches ? 70 : 62 + Math.sin(time * .0016) * 14;
        monument.rotation.y = .16 + (reduced.matches ? 0 : currentX * .35 + Math.sin(time * .0002) * .12);

        // Caméra : arrivée en travelling puis léger balancement.
        const phase = reduced.matches ? 0 : Math.sin(time * .00012) * .11;
        const angle = .68 + phase + (reduced.matches ? 0 : currentX * .16);
        const progress = reduced.matches ? 1 : THREE.MathUtils.clamp(seconds / 2.6, 0, 1);
        const arrival = 1 - Math.pow(1 - progress, 3);
        const distance = (host!.clientWidth < 700 ? 17.5 : 12) + (1 - arrival) * 5;
        camera.position.set(Math.sin(angle) * distance, 6.1 + (1 - arrival) * 2.5 + (reduced.matches ? 0 : currentY * .7), Math.cos(angle) * distance);
        camera.lookAt(.4, .5, 0);
        if (!reduced.matches) { particles.rotation.y = time * .000018; particles.position.y = Math.sin(time * .0004) * .25; }
        renderer.render(scene, camera);
        needsRender = false;
      };

      const observer = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; }, { threshold: .01 }); observer.observe(host!);
      resize(); frame = requestAnimationFrame(draw); host!.dataset.scene = "webgl";
      window.addEventListener("resize", resize); host!.addEventListener("pointermove", pointer);
      window.addEventListener("box-scene-reveal", reveal);
      cleanup = () => {
        cancelAnimationFrame(frame); observer.disconnect();
        window.removeEventListener("resize", resize); window.removeEventListener("box-scene-reveal", reveal); host!.removeEventListener("pointermove", pointer);
        scene.traverse((object) => {
          const mesh = object as Mesh;
          mesh.geometry?.dispose();
          const material = mesh.material;
          if (Array.isArray(material)) material.forEach((m) => m.dispose()); else material?.dispose();
        });
        texture.dispose(); glowTexture.dispose(); environment.dispose();
        renderer.dispose(); renderer.domElement.remove();
      };
    }
    initialize().catch((error) => { console.error("[scene 3D]", error); if (host && !disposed) host.dataset.scene = "fallback"; });
    return () => { disposed = true; cleanup(); };
  }, []);
  return <div ref={hostRef} aria-hidden="true" className="absolute inset-0 bg-linear-to-b from-[#0e2238] to-[#06101c]" />;
}
