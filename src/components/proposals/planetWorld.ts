import type * as T from "three";
import { hash } from "./chapters";

// Décor de la proposition G : une planète miniature (savane, baobabs, cases, nuages) et cinq lieux
// posés sur son équateur. Tout est modelé avec des formes simples, sans fichier 3D à télécharger.

export const RADIUS = 6.4;
export const STATIONS = 5;
export const STEP = (Math.PI * 2) / STATIONS;

const C = { grass: 0x8ed07c, path: 0xffe3ad, azur: 0x1c9ce5, deep: 0x1069a3, sky: 0x9fd9fa, white: 0xffffff, sun: 0xffc93c, amber: 0xffa62b, coral: 0xff7d6b, mint: 0x4fd1ab, clay: 0xdf9a63, straw: 0xf2cf7e, trunk: 0xa8795a, leaf: 0x4fb573, leaf2: 0x7fcf6e, skin: 0x7a4a2f, skin2: 0x9a6240, hair: 0x2b1a14, ink: 0x17456b };

export function createWorld(THREE: typeof T, font: string) {
  const cache = new Map<string, T.Material>(), textures: T.Texture[] = [];
  const mat = (color: number, roughness = .75) => { const key = `${color}-${roughness}`; if (!cache.has(key)) cache.set(key, new THREE.MeshStandardMaterial({ color, roughness })); return cache.get(key)!; };
  const mesh = (geometry: T.BufferGeometry, material: T.Material, parent: T.Object3D, x = 0, y = 0, z = 0, shadow = true) => { const m = new THREE.Mesh(geometry, material); m.position.set(x, y, z); m.castShadow = shadow; m.receiveShadow = true; parent.add(m); return m; };
  const box = (w: number, h: number, d: number) => new THREE.BoxGeometry(w, h, d);
  const cyl = (a: number, b: number, h: number, s = 18) => new THREE.CylinderGeometry(a, b, h, s);
  const ball = (r: number, s = 16) => new THREE.SphereGeometry(r, s, Math.round(s * .75));

  const paint = (w: number, h: number, draw: (g: CanvasRenderingContext2D) => void) => {
    const c = document.createElement("canvas"); c.width = w; c.height = h; const g = c.getContext("2d")!; g.textAlign = "center"; g.textBaseline = "middle"; draw(g);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; textures.push(t);
    const m = new THREE.MeshStandardMaterial({ map: t, roughness: .6, transparent: true }); cache.set(`tex${textures.length}`, m); return m;
  };
  const starPath = (g: CanvasRenderingContext2D, x: number, y: number, r: number) => { g.beginPath(); for (let i = 0; i < 10; i++) { const a = (i * Math.PI) / 5 - Math.PI / 2, q = i % 2 ? r * .46 : r; g.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); } g.closePath(); g.fill(); };
  const starGeometry = (r: number, depth: number) => { const s = new THREE.Shape(); for (let i = 0; i < 10; i++) { const a = (i * Math.PI) / 5 + Math.PI / 2, q = i % 2 ? r * .5 : r; if (i) s.lineTo(Math.cos(a) * q, Math.sin(a) * q); else s.moveTo(Math.cos(a) * q, Math.sin(a) * q); } s.closePath(); const g = new THREE.ExtrudeGeometry(s, { depth, bevelEnabled: true, bevelSize: r * .12, bevelThickness: r * .12, bevelSegments: 2 }); g.center(); return g; };

  const planet = new THREE.Group();
  mesh(new THREE.SphereGeometry(RADIUS, 72, 48), mat(C.grass, .95), planet, 0, 0, 0, false);
  const road = mesh(new THREE.CylinderGeometry(RADIUS + .03, RADIUS + .03, 1.25, 120, 1, true), mat(C.path, .95), planet, 0, 0, .55, false); road.rotation.x = Math.PI / 2;

  // Pose un objet sur le sol : theta fait le tour de la planète, z l'éloigne du chemin.
  const place = (object: T.Object3D, theta: number, z: number, scale = 1) => {
    const ring = Math.sqrt(RADIUS * RADIUS - z * z); const normal = new THREE.Vector3(Math.sin(theta) * ring, Math.cos(theta) * ring, z);
    object.position.copy(normal).multiplyScalar(.998); object.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), normal.clone().normalize()); object.scale.setScalar(scale); planet.add(object);
  };

  // --- Végétation et village ---
  const baobab = () => { const g = new THREE.Group(); mesh(cyl(.17, .34, 1.15, 10), mat(C.trunk), g, 0, .55, 0); [[0, 1.35, 0, .42], [.42, 1.22, .05, .3], [-.4, 1.25, -.05, .32], [.1, 1.2, .35, .28]].forEach(([x, y, z, r], i) => { const b = mesh(ball(r, 12), mat(i % 2 ? C.leaf2 : C.leaf), g, x, y, z); b.scale.y = .62; }); return g; };
  const acacia = () => { const g = new THREE.Group(); mesh(cyl(.05, .09, 1.3, 8), mat(C.trunk), g, 0, .65, 0); const a = mesh(ball(.72, 14), mat(C.leaf), g, 0, 1.36, 0); a.scale.y = .24; const b = mesh(ball(.42, 12), mat(C.leaf2), g, .22, 1.58, .05); b.scale.y = .26; return g; };
  const hut = () => { const g = new THREE.Group(); mesh(cyl(.42, .46, .62, 16), mat(C.clay), g, 0, .31, 0); mesh(new THREE.ConeGeometry(.68, .62, 16), mat(C.straw, .95), g, 0, .9, 0); mesh(box(.2, .36, .06), mat(C.ink), g, 0, .2, .44); return g; };
  const bush = () => { const g = new THREE.Group(); mesh(ball(.22, 10), mat(C.leaf2), g, 0, .12, 0); mesh(ball(.16, 10), mat(C.leaf), g, .2, .09, .05); return g; };
  const makers = [baobab, acacia, bush, hut, acacia, bush];
  for (let i = 0; i < 84; i++) {
    const theta = hash(i + 3) * Math.PI * 2, back = i % 4 !== 0; const z = back ? -2 - hash(i + 5) * 3.2 : 2 + hash(i + 5) * 2.2;
    const near = Math.abs((((theta + STEP / 2) % STEP) + STEP) % STEP - STEP / 2); // écart angulaire avec le lieu le plus proche
    if (near < .24 && z > -3.6 && z < 2.6) continue;
    const object = makers[i % makers.length](); object.rotateY(hash(i + 9) * 6); place(object, theta, z, back ? .8 + hash(i + 8) * .6 : .45 + hash(i + 8) * .3);
  }

  // Fleurs : une seule géométrie répétée, donc presque gratuit à dessiner.
  const FLOWERS = 420, flowers = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(.055, 0), mat(C.white, .6), FLOWERS); const dummy = new THREE.Object3D(), tone = new THREE.Color();
  for (let i = 0; i < FLOWERS; i++) {
    const theta = hash(i + 301) * Math.PI * 2, side = i % 5 < 3 ? 1 : -1, z = side > 0 ? 1.4 + hash(i + 307) * 3.6 : -.4 - hash(i + 307) * 4; const ring = Math.sqrt(RADIUS * RADIUS - z * z);
    dummy.position.set(Math.sin(theta) * ring, Math.cos(theta) * ring, z).multiplyScalar(1.004); dummy.scale.setScalar(.7 + hash(i + 311) * .9); dummy.updateMatrix(); flowers.setMatrixAt(i, dummy.matrix); flowers.setColorAt(i, tone.setHex([C.white, C.sun, C.coral, C.white, C.sky][i % 5]));
  }
  planet.add(flowers);

  // --- Les cinq lieux ---
  const stations: T.Group[] = [];
  const station = (i: number) => { const pivot = new THREE.Group(); pivot.rotation.z = -i * STEP; planet.add(pivot); const g = new THREE.Group(); g.position.set(0, Math.sqrt(RADIUS ** 2 - 1.5 ** 2) - .12, -1.5); pivot.add(g); stations.push(g); return g; };
  const spinners: { object: T.Object3D; base: number; phase: number }[] = [];
  const float = (object: T.Object3D, phase: number) => { spinners.push({ object, base: object.position.y, phase }); };

  { // 0 · Le centre de formation
    const g = station(0);
    mesh(box(3.5, 1.7, 1.5), mat(C.white), g, 0, .85, 0); mesh(box(3.8, .22, 1.8), mat(C.azur), g, 0, 1.8, 0);
    mesh(box(1.5, .7, 1.55), mat(C.white), g, 0, 2.2, 0); const roof = mesh(cyl(.01, 1.28, .62, 4), mat(C.azur), g, 0, 2.86, 0); roof.rotation.y = Math.PI / 4;
    mesh(box(.62, 1.05, .1), mat(C.azur), g, 0, .55, .76); for (const x of [-1.25, -.68, .68, 1.25]) mesh(box(.36, .5, .08), mat(C.sky, .2), g, x, 1.0, .76);
    mesh(new THREE.PlaneGeometry(1.36, .5), paint(680, 250, (c) => { c.fillStyle = "#1c9ce5"; c.font = `800 190px ${font}`; c.fillText("BOX", 340, 132); }), g, 0, 2.2, .79, false);
    mesh(cyl(.035, .035, 2.6, 8), mat(C.white), g, 2.25, 1.3, .3); const flag = mesh(box(.72, .42, .03), mat(C.sun), g, 2.62, 2.36, .3); spinners.push({ object: flag, base: 2.36, phase: 1 });
  }
  { // 1 · Le téléphone géant de l'évaluation
    const g = station(1); const p = new THREE.Group(); p.rotation.set(-.06, -.22, .05); p.position.x = 1.15; g.add(p);
    mesh(box(1.85, 3.3, .22), mat(C.azur, .35), p, 0, 1.72, 0);
    mesh(new THREE.PlaneGeometry(1.64, 3.06), paint(512, 956, (c) => {
      c.fillStyle = "#ffffff"; c.fillRect(0, 0, 512, 956); c.fillStyle = "#0c2a45"; c.font = `800 60px ${font}`; c.fillText("Votre avis", 256, 110);
      [5, 4, 5, 5].forEach((n, r) => { const y = 235 + r * 150; c.fillStyle = "#cfe3f2"; c.fillRect(60, y - 52, 210 + r * 40, 18); for (let k = 0; k < 5; k++) { c.fillStyle = k < n ? "#ffb800" : "#dfeaf3"; starPath(c, 92 + k * 82, y + 14, 36); } });
      c.fillStyle = "#1c9ce5"; c.beginPath(); c.roundRect(60, 806, 392, 92, 46); c.fill(); c.fillStyle = "#fff"; c.font = `700 42px ${font}`; c.fillText("Envoyer", 256, 854);
    }), p, 0, 1.72, .13, false);
    [[-.55, 2.95, .3, .42], [2.75, 3.1, .1, .5], [2.85, 1.35, .6, .3], [-1.75, 2.35, .4, .28]].forEach(([x, y, z, r], i) => { const s = mesh(starGeometry(r, .12), mat(i % 2 ? C.amber : C.sun, .35), g, x, y, z); float(s, i * 1.7); });
  }
  { // 2 · La scène du quiz
    const g = station(2);
    mesh(box(4.1, .24, 1.7), mat(C.coral), g, 0, .14, .15); mesh(box(3.9, 2.25, .16), mat(C.ink, .5), g, 0, 2.3, -.55);
    mesh(new THREE.PlaneGeometry(3.68, 2.04), paint(1024, 568, (c) => {
      c.fillStyle = "#fff6dc"; c.fillRect(0, 0, 1024, 568); c.fillStyle = "#ff5d4a"; c.beginPath(); c.roundRect(56, 44, 220, 70, 35); c.fill(); c.fillStyle = "#fff"; c.font = `800 40px ${font}`; c.fillText("DIRECT", 166, 81);
      [["#1c9ce5", .92], ["#ffb800", .74], ["#34c9a1", .58], ["#ff7d6b", .38]].forEach(([color, w], r) => { const y = 164 + r * 96; c.fillStyle = "#f1e3bd"; c.beginPath(); c.roundRect(56, y, 912, 62, 31); c.fill(); c.fillStyle = color as string; c.beginPath(); c.roundRect(56, y, 912 * (w as number), 62, 31); c.fill(); });
    }), g, 0, 2.3, -.46, false);
    [[-1, .62, C.sky], [0, .95, C.sun], [1, .42, C.mint]].forEach(([x, h, color]) => mesh(box(.92, h, .8), mat(color), g, x, .26 + h / 2, .4));
    const cup = new THREE.Group(); cup.position.set(0, 1.28, .4); g.add(cup); mesh(cyl(.26, .13, .36, 18), mat(C.sun, .25), cup, 0, .4, 0); mesh(cyl(.05, .05, .18, 8), mat(C.sun, .25), cup, 0, .14, 0); mesh(cyl(.16, .18, .08, 16), mat(C.amber, .3), cup, 0, .03, 0); for (const s of [-1, 1]) { const h = mesh(new THREE.TorusGeometry(.12, .03, 8, 16), mat(C.sun, .25), cup, s * .26, .42, 0); h.scale.y = 1.2; } float(cup, .4);
    for (const x of [-2.2, 2.2]) { mesh(cyl(.05, .05, 3.5, 8), mat(C.white), g, x, 1.75, -.4); const lamp = mesh(new THREE.ConeGeometry(.22, .36, 14), mat(C.sun), g, x, 3.5, -.2); lamp.rotation.x = -.7; }
  }
  { // 3 · L'attestation géante
    const g = station(3); const p = new THREE.Group(); p.rotation.set(-.05, .18, -.03); p.position.y = .62; p.scale.setScalar(.95); g.add(p);
    mesh(box(4.1, 2.95, .14), mat(C.sun, .45), p, 0, 1.95, 0); for (const x of [-1.5, 1.5]) mesh(cyl(.08, .08, 1.5, 10), mat(C.trunk), p, x, 0, 0);
    mesh(new THREE.PlaneGeometry(3.8, 2.66), paint(1024, 716, (c) => {
      c.fillStyle = "#fffdf6"; c.fillRect(0, 0, 1024, 716); c.strokeStyle = "#1c9ce5"; c.lineWidth = 10; c.strokeRect(34, 34, 956, 648);
      c.fillStyle = "#1283c8"; c.font = `800 92px ${font}`; c.fillText("ATTESTATION", 512, 170); c.fillStyle = "#54708a"; c.font = `500 40px ${font}`; c.fillText("de formation, décernée à", 512, 256);
      c.fillStyle = "#0c2a45"; c.font = `800 84px ${font}`; c.fillText("Vous", 512, 372); c.fillStyle = "#cfe0ec"; c.fillRect(250, 428, 524, 8); c.fillRect(120, 520, 430, 14); c.fillRect(120, 562, 350, 14);
    }), p, 0, 1.95, .08, false);
    const seal = new THREE.Group(); seal.position.set(1.28, 1.15, .2); p.add(seal); for (const s of [-1, 1]) { const r = mesh(box(.2, .78, .03), mat(C.azur), seal, s * .14, -.42, -.02); r.rotation.z = s * .22; } const coin = mesh(cyl(.42, .42, .1, 28), mat(C.amber, .3), seal); coin.rotation.x = Math.PI / 2; mesh(starGeometry(.22, .05), mat(C.white, .4), seal, 0, 0, .09); float(seal, 2);
  }
  { // 4 · La montgolfière du départ
    const g = station(4); const balloon = new THREE.Group(); balloon.position.set(0, .95, 0); g.add(balloon);
    for (let i = 0; i < 12; i++) mesh(new THREE.SphereGeometry(1.5, 8, 24, (i / 12) * Math.PI * 2, Math.PI / 6), mat([C.azur, C.white, C.sun][i % 3], .5), balloon, 0, 2.55, 0).scale.y = 1.12;
    mesh(cyl(.56, .46, .5, 18), mat(C.clay), balloon, 0, .1, 0); for (const [x, z] of [[-.38, -.28], [.38, -.28], [-.38, .28], [.38, .28]]) { const r = mesh(cyl(.014, .014, 1.05, 5), mat(C.trunk), balloon, x * 1.25, .78, z * 1.25, false); r.rotation.set(z * .5, 0, -x * .5); }
    balloon.name = "balloon"; float(balloon, 0);
    for (const x of [-1.75, 1.75]) { mesh(cyl(.05, .06, 1.9, 8), mat(C.white), g, x, .95, .5); const s = mesh(starGeometry(.24, .08), mat(C.sun, .35), g, x, 2.1, .5); float(s, x); }
  }

  const cloud = new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0xffffff, emissiveIntensity: .32, roughness: 1 }); cache.set("cloud", cloud);
  // --- Nuages (ils tournent plus lentement que la planète) ---
  const clouds = new THREE.Group();
  for (let i = 0; i < 13; i++) {
    const g = new THREE.Group(); for (let k = 0; k < 4; k++) mesh(ball(.34 + hash(i * 7 + k) * .26, 12), cloud, g, (k - 1.5) * .46, hash(i + k * 3) * .2, 0, false).scale.y = .72;
    const a = (i / 13) * Math.PI * 2, r = RADIUS + 5.2 + hash(i + 2) * 2; g.position.set(Math.sin(a) * r, Math.cos(a) * r, -6.5 - hash(i + 4) * 2); g.rotation.z = -a; g.scale.setScalar(.8 + hash(i + 6) * .7); clouds.add(g);
  }

  // --- Les apprenants ---
  const walker = (shirt: number, skin: number, bag: number, hair: "afro" | "bun" | "cap") => {
    const root = new THREE.Group(), body = new THREE.Group(); root.add(body);
    const torso = mesh(new THREE.CapsuleGeometry(.17, .26, 4, 14), mat(shirt), body, 0, .62, 0); torso.scale.z = .85;
    const head = new THREE.Group(); head.position.y = 1.06; body.add(head); mesh(ball(.2, 18), mat(skin), head);
    if (hair === "cap") { mesh(new THREE.SphereGeometry(.215, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2), mat(C.sun), head, 0, .03, 0); mesh(cyl(.15, .15, .03, 14), mat(C.sun), head, 0, .05, .18); }
    else { const h = mesh(ball(hair === "afro" ? .25 : .21, 14), mat(C.hair, .95), head, 0, .08, -.05); h.scale.y = .9; if (hair === "bun") mesh(ball(.11, 10), mat(C.hair, .95), head, 0, .29, -.08); }
    for (const s of [-1, 1]) mesh(ball(.026, 8), mat(C.hair), head, s * .075, .01, .185, false); const smile = mesh(new THREE.TorusGeometry(.05, .012, 6, 12, Math.PI), mat(C.white), head, 0, -.06, .18, false); smile.rotation.z = Math.PI;
    mesh(box(.27, .34, .15), mat(bag), body, 0, .66, -.2);
    const limb = (x: number, y: number, length: number, r: number, color: number, end: number) => { const pivot = new THREE.Group(); pivot.position.set(x, y, 0); body.add(pivot); mesh(cyl(r, r, length, 8), mat(color), pivot, 0, -length / 2, 0); const foot = mesh(ball(r * 1.35, 8), mat(end), pivot, 0, -length, r * .5); foot.scale.z = 1.4; return pivot; };
    return { root, body, head, arms: [limb(-.22, .8, .34, .05, shirt, skin), limb(.22, .8, .34, .05, shirt, skin)], legs: [limb(-.09, .42, .36, .065, C.ink, C.white), limb(.09, .42, .36, .065, C.ink, C.white)] };
  };
  const walkers = [walker(C.azur, C.skin, C.sun, "afro"), walker(C.coral, C.skin2, C.azur, "bun"), walker(C.mint, C.skin, C.coral, "cap")];

  const dispose = (scene: T.Object3D) => { scene.traverse((o) => (o as T.Mesh).geometry?.dispose()); cache.forEach((m) => m.dispose()); textures.forEach((t) => t.dispose()); };
  return { planet, clouds, stations, spinners, walkers, dispose };
}
