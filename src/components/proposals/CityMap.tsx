// Carte simplifiée du Burkina Faso et de la Côte d'Ivoire (contours en longitude, latitude).
type Point = [number, number];
const BURKINA: Point[] = [[-5.4, 10.37], [-5.47, 10.95], [-5.2, 11.38], [-5.22, 11.71], [-4.43, 12.54], [-4.28, 13.23], [-4.01, 13.47], [-3.52, 13.34], [-3.1, 13.54], [-2.97, 13.8], [-2.19, 14.25], [-2, 14.56], [-1.07, 14.97], [-0.52, 15.12], [-0.27, 14.92], [0.37, 14.93], [0.3, 14.44], [0.43, 13.99], [0.99, 13.34], [1.02, 12.85], [2.18, 12.63], [2.15, 11.94], [1.94, 11.64], [1.45, 11.55], [1.24, 11.11], [0.9, 11], [0.02, 11.02], [-0.44, 11.1], [-0.76, 10.94], [-1.2, 11.01], [-2.94, 10.96], [-2.96, 10.4], [-2.83, 9.64], [-3.51, 9.9], [-3.98, 9.86], [-4.33, 9.61], [-4.78, 9.82], [-4.95, 10.15]];
const IVOIRE: Point[] = [[-2.83, 9.64], [-2.56, 8.22], [-2.98, 7.38], [-3.24, 6.25], [-2.81, 5.39], [-2.86, 4.99], [-3.31, 4.98], [-4.01, 5.18], [-4.65, 5.17], [-5.83, 4.99], [-6.53, 4.71], [-7.52, 4.34], [-7.71, 4.36], [-7.64, 5.19], [-7.54, 5.31], [-7.57, 5.71], [-7.99, 6.13], [-8.31, 6.19], [-8.6, 6.47], [-8.39, 6.91], [-8.49, 7.4], [-8.44, 7.69], [-8.28, 7.69], [-8.22, 8.12], [-8.3, 8.32], [-8.2, 8.46], [-7.83, 8.58], [-8.08, 9.38], [-8.31, 9.79], [-8.23, 10.13], [-8.03, 10.21], [-7.9, 10.3], [-7.62, 10.15], [-6.85, 10.14], [-6.67, 10.43], [-6.49, 10.41], [-6.21, 10.52], [-6.05, 10.1], [-5.82, 10.22], [-5.4, 10.37], [-4.95, 10.15], [-4.78, 9.82], [-4.33, 9.61], [-3.98, 9.86], [-3.51, 9.9]];
const CITIES: Record<string, { at: Point; left?: boolean }> = { Ouagadougou: { at: [-1.53, 12.37] }, Koudougou: { at: [-2.36, 12.25], left: true }, Abidjan: { at: [-4.01, 5.36] } };

const project = ([lon, lat]: Point): Point => [(lon + 8.8) * 50, (15.4 - lat) * 51];
const path = (points: Point[]) => `M${points.map((p) => project(p).map(Math.round).join(" ")).join("L")}Z`;

export function CityMap({ cities }: { cities: string[] }) {
  return (
    <svg viewBox="0 0 560 570" role="img" aria-label={`Carte des villes : ${cities.join(", ")}`} className="mx-auto w-full max-w-[34rem]">
      <g className="fill-brand-100 stroke-white" strokeWidth="3" strokeLinejoin="round"><path pathLength={1} className="live-land" d={path(BURKINA)} /><path pathLength={1} className="live-land" d={path(IVOIRE)} /></g>
      <g className="fill-brand-700 text-[17px] font-semibold" textAnchor="middle"><text x="385" y="84">Burkina Faso</text><text x="150" y="405">Côte d’Ivoire</text></g>
      <path className="live-route stroke-brand-500" fill="none" strokeWidth="3.5" strokeDasharray="3 11" strokeLinecap="round" d={`M${project(CITIES.Ouagadougou.at).join(" ")}C430 270 330 380 ${project(CITIES.Abidjan.at).join(" ")}`} />
      {cities.filter((c) => CITIES[c]).map((c, i) => {
        const { at, left } = CITIES[c], [x, y] = project(at);
        return (
          <g key={c} transform={`translate(${Math.round(x)} ${Math.round(y)})`} style={{ "--i": i } as React.CSSProperties}>
            <circle r="12" className="live-pulse fill-brand-400 opacity-0" />
            <g className="live-pin">
            <path d="M0 0C-5-8-12-14-12-23a12 12 0 0 1 24 0C12-14 5-8 0 0Z" className="fill-brand-600" /><circle cy="-23" r="4.5" fill="#fff" />
            <text x={left ? -18 : 18} y="-15" textAnchor={left ? "end" : "start"} className="fill-[#0c2a45] text-[20px] font-extrabold">{c}</text>
            </g>
          </g>
        );
      })}
    </svg>
  );
}
