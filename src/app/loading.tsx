import { ARETES_BLEUES, ARETES_NOIRES } from "@/components/Logo";

// Affiché pendant le chargement d'une page (navigation dans le site) : les arêtes du cube
// s'allument l'une après l'autre, en boucle.
const ARETES = [...ARETES_BLEUES.map((a) => ({ a, bleu: true })), ...ARETES_NOIRES.map((a) => ({ a, bleu: false }))];

export default function Loading() {
  return (
    <div role="status" className="flex min-h-[70dvh] flex-1 flex-col items-center justify-center gap-5 bg-[linear-gradient(180deg,#f2faff,#ffffff)]">
      <svg viewBox="40 130 396 396" className="h-16 w-16" fill="none" strokeWidth="20" aria-hidden="true">
        {ARETES.map(({ a: [x1, y1, x2, y2], bleu }, i) => (
          <path key={i} d={`M${x1} ${y1} ${x2} ${y2}`} stroke={bleu ? "#1a9cf0" : "#111111"} className="page-loader-arete" style={{ "--d": `${i * 0.15}s` } as React.CSSProperties} />
        ))}
      </svg>
      <p className="text-sm font-semibold tracking-wide text-[#0c2a45]/70">Chargement…</p>
    </div>
  );
}
