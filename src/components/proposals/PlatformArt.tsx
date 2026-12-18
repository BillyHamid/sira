import { CubeIcon } from "@/components/Logo";

const hexagon = "[clip-path:polygon(50%_0,100%_25%,100%_75%,50%_100%,0_75%,0_25%)]";

// Illustrations de la plateforme (décoratives).
export function Ranking() {
  return <div className="flex h-full w-full items-end justify-center gap-2.5">{[["2", "h-[62%]", "bg-brand-300"], ["1", "h-full", "bg-[#ffd23f]"], ["3", "h-[44%]", "bg-[#7ee0c3]"]].map(([n, height, tone]) => <span key={n} className={`pro-bar flex w-14 items-start justify-center rounded-t-2xl pt-3 text-2xl font-extrabold ${height} ${tone}`}>{n}</span>)}</div>;
}
export function Rating() {
  return <div className="w-full space-y-3.5">{[5, 4, 5].map((n, row) => <div key={row} className="flex justify-center gap-2">{[0, 1, 2, 3, 4].map((i) => <span key={i} style={{ "--i": row * 5 + i } as React.CSSProperties} className={`live-dot h-8 w-7 ${hexagon} ${i < n ? "bg-brand-500" : "bg-brand-500/20"}`} />)}</div>)}</div>;
}
export function Certificate() {
  return (
    <div className="anim-cert flex aspect-[1.42] w-full max-w-52 flex-col items-center justify-between rounded-xl border-2 border-brand-300 bg-white p-4">
      <CubeIcon className="h-7 w-7" /><span className="text-sm font-extrabold">Attestation</span><span className="anim-cert-line block h-2 w-3/4 rounded-full bg-brand-500" />
      <span className={`anim-cert-seal flex h-8 w-7 items-center justify-center self-end bg-[#ffd23f] text-sm font-extrabold ${hexagon}`}>✓</span>
    </div>
  );
}
