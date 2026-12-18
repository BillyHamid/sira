import type * as T from "three";

// Cube aux arêtes biseautées : 44 triangles (contre 108 pour un cube arrondi), normales franches.
export function chamferBox(THREE: typeof T, bevel = .1) {
  const h = .5, b = .5 - bevel; const out: number[] = [];
  type V = [number, number, number];
  const tri = (p: V, q: V, r: V) => { // oriente chaque triangle vers l'extérieur
    const n = [(q[1] - p[1]) * (r[2] - p[2]) - (q[2] - p[2]) * (r[1] - p[1]), (q[2] - p[2]) * (r[0] - p[0]) - (q[0] - p[0]) * (r[2] - p[2]), (q[0] - p[0]) * (r[1] - p[1]) - (q[1] - p[1]) * (r[0] - p[0])];
    const outward = n[0] * (p[0] + q[0] + r[0]) + n[1] * (p[1] + q[1] + r[1]) + n[2] * (p[2] + q[2] + r[2]) > 0;
    out.push(...p, ...(outward ? q : r), ...(outward ? r : q));
  };
  const on = (axis: number, s: number, u: number, v: number): V => { const p: V = [0, 0, 0]; p[axis] = s * h; p[(axis + 1) % 3] = u * b; p[(axis + 2) % 3] = v * b; return p; };
  for (let a = 0; a < 3; a++) for (const s of [-1, 1]) {
    tri(on(a, s, -1, -1), on(a, s, 1, -1), on(a, s, 1, 1)); tri(on(a, s, -1, -1), on(a, s, 1, 1), on(a, s, -1, 1)); // faces
    for (const s2 of [-1, 1]) { // arêtes entre la face a et la face a+1
      const n = (a + 1) % 3; const p1 = on(a, s, s2, -1), p2 = on(a, s, s2, 1), q1 = on(n, s2, -1, s), q2 = on(n, s2, 1, s);
      tri(p1, p2, q2); tri(p1, q2, q1);
    }
  }
  for (const x of [-1, 1]) for (const y of [-1, 1]) for (const z of [-1, 1]) tri([x * h, y * b, z * b], [x * b, y * h, z * b], [x * b, y * b, z * h]); // coins
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.Float32BufferAttribute(out, 3)); geometry.computeVertexNormals();
  return geometry;
}

// Qualité adaptative : si la machine peine, on baisse la résolution, puis on coupe les ombres.
export function adaptiveQuality(renderer: T.WebGLRenderer, start: number, onLow: () => void) {
  let ratio = Math.min(window.devicePixelRatio, start), sum = 0, count = 0, last = 0, low = false;
  renderer.setPixelRatio(ratio);
  return (now: number) => {
    const delta = now - last; last = now;
    if (delta <= 0 || delta > 250) return; // onglet masqué ou première image
    sum += delta; count++;
    if (count < 45) return;
    const average = sum / count; sum = 0; count = 0;
    if (average < 20) return; // moins de 50 images par seconde
    if (ratio > .75) { ratio = Math.max(.75, ratio - .2); renderer.setPixelRatio(ratio); }
    else if (!low) { low = true; onLow(); }
  };
}
