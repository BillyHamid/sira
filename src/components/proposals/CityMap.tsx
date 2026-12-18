// Carte schématique des villes BOX AFRICA : Ouagadougou (le siège) au centre, des trajets animés
// vers les autres villes, placées à peu près selon leur position réelle (nord en haut, est à droite).
// Ce n'est pas une carte à l'échelle : Dubaï est rapprochée pour que tout tienne dans le cadre.

export type Ville = { nom: string; pays: string };
// lx/ly : position de l'étiquette par rapport à l'épingle ; courbe : sens du trajet (1 ou -1).
type Place = { x: number; y: number; lx: number; ly: number; ancre: "start" | "middle" | "end"; courbe: 1 | -1 };

const SIEGE = "Ouagadougou";
const PLACES: Record<string, Place> = {
  Tunis: { x: 300, y: 72, lx: 22, ly: -26, ancre: "start", courbe: -1 },
  "Dubaï": { x: 568, y: 150, lx: 16, ly: -82, ancre: "end", courbe: -1 },
  Bamako: { x: 80, y: 250, lx: 0, ly: -82, ancre: "middle", courbe: 1 },
  Niamey: { x: 455, y: 290, lx: 0, ly: 34, ancre: "middle", courbe: -1 },
  Ouagadougou: { x: 270, y: 290, lx: 0, ly: -92, ancre: "middle", courbe: 1 },
  Koudougou: { x: 150, y: 360, lx: 0, ly: 34, ancre: "middle", courbe: 1 },
  Abidjan: { x: 230, y: 460, lx: 22, ly: -26, ancre: "start", courbe: 1 },
};

// Courbe légère entre le siège et une ville (point de contrôle décalé sur le côté).
function trajet(a: Place, b: Place) {
  const mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2, dx = b.x - a.x, dy = b.y - a.y, k = 0.16 * b.courbe;
  return `M${a.x} ${a.y}Q${Math.round(mx - dy * k)} ${Math.round(my + dx * k)} ${b.x} ${b.y}`;
}

// Contour blanc sous le texte : il reste lisible même quand un trajet passe derrière.
const halo = { paintOrder: "stroke", stroke: "#fff", strokeWidth: 6, strokeLinejoin: "round" } as React.CSSProperties;

function Etiquette({ ville, place, siege }: { ville: Ville; place: Place; siege: boolean }) {
  const { lx, ly, ancre } = place;
  return (
    <text x={lx} y={ly} textAnchor={ancre} style={halo}>
      <tspan className={`fill-[#0c2a45] font-extrabold ${siege ? "text-[28px]" : "text-[24px]"}`}>{ville.nom}</tspan>
      <tspan x={lx} dy="21" className="fill-brand-700 text-[16px] font-semibold">{siege ? `${ville.pays} · siège` : ville.pays}</tspan>
    </text>
  );
}

export function CityMap({ villes }: { villes: Ville[] }) {
  const siege = PLACES[SIEGE];
  const placees = villes.filter((v) => PLACES[v.nom]);
  return (
    <svg viewBox="0 0 620 500" role="img" aria-label={`Carte des villes : ${villes.map((v) => `${v.nom} (${v.pays})`).join(", ")}`} className="mx-auto w-full max-w-[36rem]">
      <defs>
        <pattern id="carte-points" width="22" height="22" patternUnits="userSpaceOnUse"><circle cx="11" cy="11" r="1.6" className="fill-brand-200" /></pattern>
        <radialGradient id="carte-fondu"><stop offset="55%" stopColor="#fff" /><stop offset="100%" stopColor="#fff" stopOpacity="0" /></radialGradient>
        <mask id="carte-masque"><rect width="620" height="500" fill="url(#carte-fondu)" /></mask>
      </defs>
      {/* Fond : trame de points qui s'estompe sur les bords */}
      <rect width="620" height="500" fill="url(#carte-points)" mask="url(#carte-masque)" />
      {/* Trajets depuis le siège */}
      <g fill="none" strokeWidth="3" strokeDasharray="3 10" strokeLinecap="round">
        {placees.filter((v) => v.nom !== SIEGE).map((v) => <path key={v.nom} className="live-route stroke-brand-500" d={trajet(siege, PLACES[v.nom])} />)}
      </g>
      {placees.map((v, i) => {
        const p = PLACES[v.nom], estSiege = v.nom === SIEGE;
        return (
          <g key={v.nom} transform={`translate(${p.x} ${p.y})`} style={{ "--i": i } as React.CSSProperties}>
            <circle r={estSiege ? 16 : 12} className="live-pulse fill-brand-400 opacity-0" />
            <g className="live-pin">
              <g transform={estSiege ? "scale(1.25)" : undefined}>
                <path d="M0 0C-5-8-12-14-12-23a12 12 0 0 1 24 0C12-14 5-8 0 0Z" className={estSiege ? "fill-brand-700" : "fill-brand-600"} />
                <circle cy="-23" r="4.5" fill="#fff" />
              </g>
              <Etiquette ville={v} place={p} siege={estSiege} />
            </g>
          </g>
        );
      })}
    </svg>
  );
}
