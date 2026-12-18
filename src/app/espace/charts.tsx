import { mention, noteLabel } from "@/lib/member-stats";
import type { Formation } from "@/lib/member";

export const percent = (value: number) => `${Math.round(value)} %`;

// Par formation : taux de réussite aux quiz et note de BOX, ramenés à la même longueur.
export function PerformanceBars({ formations }: { formations: Formation[] }) {
  return (
    <div>
      <p className="flex flex-wrap gap-x-5 gap-y-1 text-sm text-slate-600">
        <span className="flex items-center gap-2"><i aria-hidden="true" className="h-2.5 w-2.5 rounded-sm bg-brand-600" />Réussite aux quiz</span>
        <span className="flex items-center gap-2"><i aria-hidden="true" className="h-2.5 w-2.5 rounded-sm bg-[#e0a100]" />Note de BOX</span>
      </p>
      <ul className="mt-5 space-y-5">
        {formations.map((f) => (
          <li key={f.id}>
            <p className="flex justify-between gap-4 text-sm"><span className="font-semibold">{f.titre}</span><span className="shrink-0 text-slate-600">{f.year}</span></p>
            <div className="mt-2 space-y-1.5">
              <Bar value={f.success} label={f.success === null ? "Pas de quiz" : percent(f.success)} className="bg-brand-600" />
              <Bar value={f.note === null ? null : f.note * 5} label={f.note === null ? "Pas encore noté" : noteLabel(f.note)} className="bg-[#e0a100]" />
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}

function Bar({ value, label, className }: { value: number | null; label: string; className: string }) {
  return (
    <div className="flex items-center gap-3">
      <div className="h-2.5 flex-1 rounded-r-sm bg-slate-100">
        {value !== null && <div className={`h-full min-w-0.5 rounded-r-sm ${className}`} style={{ width: `${value}%` }} />}
      </div>
      <span className={`w-28 shrink-0 text-sm tabular-nums ${value === null ? "text-slate-500" : "font-semibold"}`}>{label}</span>
    </div>
  );
}

export function NoteBadge({ note }: { note: number }) {
  return <span className="inline-flex items-center gap-2 rounded-full bg-[#fff1c9] px-3 py-1 text-sm font-semibold">{noteLabel(note)}<span className="font-normal">{mention(note)}</span></span>;
}
