import { SEUILS } from "@/lib/loyalty";
import css from "./loyalty.module.css";

const R = 30, W = Math.sqrt(3) * R;
const ROWS = [4, 3, 2, 1];
// Emplacements de la pyramide, de la base vers le sommet.
const SLOTS = ROWS.flatMap((n, row) => Array.from({ length: n }, (_, i) => ({ x: W / 2 + (row * W) / 2 + i * W, y: 3 * 1.5 * R + R - row * 1.5 * R })));

// La tour du membre : un cube par formation, doré quand le quiz est réussi à 80 % ou plus.
export function Tower({ formations, className }: { formations: { id: string; titre: string; success: number | null }[]; className?: string }) {
  const cubes = [...formations].reverse().slice(-SLOTS.length);
  return (
    <svg viewBox={`-4 -4 ${4 * W + 8} ${6.5 * R + 8}`} role="img" aria-label={`Votre tour : ${formations.length} cube${formations.length > 1 ? "s" : ""}`} className={className}>
      {SLOTS.map((s, i) => {
        const f = cubes[i];
        const gold = !!f && f.success !== null && f.success >= SEUILS.excellence;
        const [top, left, right] = gold ? ["#ffe38a", "#ffc93c", "#e0a100"] : ["#ffffff", "#bfe4fb", "#7cc4ef"];
        const h = W / 2;
        return (
          <g key={f?.id ?? i} transform={`translate(${s.x} ${s.y})`}>
            {f ? (
              <g className={css.cube} style={{ "--i": i } as React.CSSProperties} stroke="#0c2a45" strokeWidth="1" strokeLinejoin="round">
                <title>{f.titre}</title>
                <path d={`M0 ${-R}L${h} ${-R / 2}L0 0L${-h} ${-R / 2}Z`} fill={top} />
                <path d={`M${-h} ${-R / 2}L0 0V${R}L${-h} ${R / 2}Z`} fill={left} />
                <path d={`M${h} ${-R / 2}L0 0V${R}L${h} ${R / 2}Z`} fill={right} />
              </g>
            ) : <path d={`M0 ${-R}L${h} ${-R / 2}V${R / 2}L0 ${R}L${-h} ${R / 2}V${-R / 2}Z`} fill="#fff" fillOpacity=".06" stroke="#fff" strokeOpacity=".35" strokeDasharray="3 4" />}
          </g>
        );
      })}
    </svg>
  );
}
