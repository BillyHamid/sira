"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { countByYear, evolution, mention, noteLabel, totals } from "@/lib/member-stats";
import { Icon } from "../attestation/[slug]/ui-base";
import css from "./explorer.module.css";

export type ExplorerItem = {
  id: string; slug: string; titre: string; formateur: string; lieu: string | null; when: string;
  year: number; month: number | null; success: number | null; note: number | null; comment: string | null;
  available: boolean; downloaded: boolean; certification: string | null; examen: "REUSSI" | "ECHEC" | null;
  rank: { rank: number; players: number } | null;
};
type Metric = "formations" | "quiz" | "note";

const MONTHS = ["Janv", "Févr", "Mars", "Avr", "Mai", "Juin", "Juil", "Août", "Sept", "Oct", "Nov", "Déc"];
const LONG = ["janvier", "février", "mars", "avril", "mai", "juin", "juillet", "août", "septembre", "octobre", "novembre", "décembre"];
const METRICS: { id: Metric; label: string; chart: string }[] = [
  { id: "formations", label: "IT Masterclass", chart: "IT Masterclass suivies" },
  { id: "quiz", label: "Réussite aux quiz", chart: "Réussite aux quiz" },
  { id: "note", label: "Note BOX", chart: "Note donnée par BOX" },
];
const SHOWN = 5;
const show = (metric: Metric, v: number | null) => v === null ? "–" : metric === "formations" ? String(Math.round(v)) : metric === "quiz" ? `${Math.round(v)} %` : noteLabel(v);
const plain = (s: string) => s.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();

// Les chiffres, le graphique et la liste suivent la même période : on clique, tout répond.
export function Explorer({ items, today }: { items: ExplorerItem[]; today: { year: number; month: number } }) {
  const [year, setYear] = useState<number | null>(null);
  const [month, setMonth] = useState<number | null>(null);
  const [metric, setMetric] = useState<Metric>("formations");
  const [open, setOpen] = useState<string | null>(null);
  const [query, setQuery] = useState("");
  const [all, setAll] = useState(false);

  const choose = (y: number | null, m: number | null = null) => { setYear(y); setMonth(m); setOpen(null); setAll(false); };
  const years = [...new Set(items.map((i) => i.year))].sort((a, b) => a - b);
  const scope = year === null ? items : items.filter((i) => i.year === year);
  const numbers = totals(scope);

  const bars = year === null
    ? countByYear(items.map((i) => i.year), today.year).map(({ year: y }) => ({ key: y, label: String(y), name: String(y), list: items.filter((i) => i.year === y), on: true, now: y === today.year }))
    : MONTHS.map((label, m) => ({ key: m + 1, label, name: `${LONG[m]} ${year}`, list: scope.filter((i) => i.month === m + 1), on: month === null || month === m + 1, now: year === today.year && today.month === m + 1 }));
  const values = bars.map((b) => (b.list.length ? totals(b.list)[metric] : null));
  const max = metric === "quiz" ? 100 : metric === "note" ? 20 : Math.max(3, ...values.map((v) => v ?? 0));
  const undated = year !== null && scope.some((i) => i.month === null);

  const found = scope.filter((i) => (month === null || i.month === month) && plain(`${i.titre} ${i.formateur}`).includes(plain(query.trim())));
  const list = all || query ? found : found.slice(0, SHOWN);
  const period = month !== null ? `${LONG[month - 1]} ${year}` : year === null ? null : String(year);

  return (
    <section aria-labelledby="explorer" className="mt-8">
      <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3">
        <h2 id="explorer" className="text-2xl font-bold tracking-tight">Mes progrès</h2>
        <div role="group" aria-label="Période" className="-mx-4 flex max-w-[100vw] gap-1.5 overflow-x-auto px-4 py-1 [scrollbar-width:none] sm:mx-0 sm:px-1">
          {[null, ...years].map((y) => (
            <button key={y ?? "toutes"} type="button" aria-pressed={year === y} onClick={() => choose(y)}
              className="min-h-11 shrink-0 cursor-pointer rounded-full border border-slate-200 px-4 text-sm font-semibold transition-colors hover:bg-brand-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-600 aria-pressed:border-[#0c2a45] aria-pressed:bg-[#0c2a45] aria-pressed:text-white">
              {y ?? "Tout"}
            </button>
          ))}
        </div>
      </div>

      <div className="mt-4 grid items-start gap-4 xl:grid-cols-[1.25fr_1fr]">
        <div className="min-w-0 overflow-hidden rounded-3xl border border-slate-200">
          <div role="group" aria-label="Indicateur affiché" className="grid grid-cols-3 border-b border-slate-200">
            {METRICS.map((m) => (
              <button key={m.id} type="button" aria-pressed={metric === m.id} onClick={() => setMetric(m.id)}
                className="group relative flex min-w-0 cursor-pointer flex-col items-start border-slate-200 p-3 text-left transition-colors not-last:border-r hover:bg-slate-50 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-brand-600 aria-pressed:bg-brand-50 sm:p-5">
                <span className="text-xs leading-tight text-slate-700 sm:text-sm">{m.label}</span>
                <span className="mt-auto pt-2 text-xl font-extrabold leading-none tracking-tight tabular-nums sm:text-4xl"><Count value={numbers[m.id]} metric={m.id} /></span>
                <Trend metric={m.id} change={m.id === "formations" && year === null ? null : evolution(items, m.id, year)} word={year === null ? "depuis" : "par rapport à"} empty={m.id === "formations" && year === null ? `sur ${years.length} an${years.length > 1 ? "s" : ""}` : ""} />
                <span aria-hidden="true" className="absolute inset-x-0 bottom-0 h-1 origin-left scale-x-0 bg-brand-600 transition-transform duration-300 group-aria-pressed:scale-x-100" />
              </button>
            ))}
          </div>

          <div className="p-4 sm:p-6">
            <p className="font-semibold">{METRICS.find((m) => m.id === metric)!.chart}{year === null ? " par année" : ` en ${year}`}</p>
            <p className="mt-0.5 text-sm text-slate-600">{year === null ? "Choisissez une année pour voir les mois." : "Choisissez un mois pour voir ses IT Masterclass."}</p>
            <div key={`${year}-${metric}`} className="mt-5 flex justify-around gap-1 sm:gap-3">
              {bars.map((b, i) => {
                const value = values[i];
                const selected = month !== null && b.on;
                return (
                  <button key={b.key} type="button" disabled={!b.list.length}
                    aria-label={`${b.name} : ${value === null ? "pas de résultat" : metric === "formations" ? `${value} IT Masterclass` : show(metric, value)}`}
                    aria-pressed={year === null ? undefined : selected}
                    onClick={() => (year === null ? choose(b.key) : choose(year, selected ? null : b.key))}
                    className="group flex min-w-0 max-w-24 flex-1 cursor-pointer flex-col items-center rounded-xl outline-none focus-visible:ring-2 focus-visible:ring-brand-600 focus-visible:ring-offset-2 disabled:cursor-default">
                    <span className="flex h-48 w-full flex-col items-center justify-end border-b border-slate-300">
                      {value !== null && <>
                        <span className={`mb-1.5 whitespace-nowrap font-bold tabular-nums ${year === null ? "text-sm" : "text-[11px] sm:text-xs"}`}>{show(metric, value)}</span>
                        <span className={`flex w-full flex-col gap-0.5 ${css.bar}`} style={{ height: `${Math.max((value / max) * 84, 3)}%`, "--i": i } as React.CSSProperties}>
                          {Array.from({ length: metric === "formations" ? value : 1 }, (_, n) => (
                            <span key={n} className={`flex-1 transition-colors first:rounded-t-md ${b.on ? "bg-brand-600 group-hover:bg-brand-800" : "bg-brand-200 group-hover:bg-brand-400"}`} />
                          ))}
                        </span>
                      </>}
                    </span>
                    <span className={`mt-2 text-xs ${b.now ? "font-bold text-brand-700" : "text-slate-600"}`}>
                      {year === null ? b.label : <><span className="sm:hidden">{b.label[0]}</span><span className="hidden sm:inline">{b.label}</span></>}
                    </span>
                  </button>
                );
              })}
            </div>
            {undated && <p className="mt-4 text-xs text-slate-600">Certaines IT Masterclass de {year} n’ont pas de mois précisé : elles sont dans la liste.</p>}
          </div>
        </div>

        <div className="min-w-0 rounded-3xl border border-slate-200 p-4 sm:p-6">
          <div className="flex min-h-8 flex-wrap items-center justify-between gap-2">
            <h3 className="font-semibold" aria-live="polite">{found.length} IT Masterclass{period && ` en ${period}`}</h3>
            {month !== null && <button type="button" onClick={() => choose(year)} className="min-h-8 cursor-pointer rounded-full bg-brand-50 px-3 text-sm font-semibold text-brand-800 hover:bg-brand-100">Toute l’année {year}</button>}
          </div>
          {items.length > 3 && (
            <input type="search" value={query} onChange={(e) => { setQuery(e.target.value); setOpen(null); }} aria-label="Chercher dans mes IT Masterclass" placeholder="Chercher une IT Masterclass, un formateur"
              className="mt-3 w-full rounded-full border border-slate-300 px-4 py-2.5 text-base outline-none placeholder:text-slate-500 focus:border-brand-500 focus:ring-4 focus:ring-brand-100 sm:text-sm" />
          )}

          <ul key={`${year}-${month}`} className="mt-2 divide-y divide-slate-200">
            {list.map((f, i) => (
              <li key={f.id} className={css.row} style={{ "--i": i } as React.CSSProperties}>
                <button type="button" aria-expanded={open === f.id} onClick={() => setOpen(open === f.id ? null : f.id)}
                  className="group flex w-full cursor-pointer items-center gap-3 rounded-lg py-3.5 text-left focus-visible:outline-2 focus-visible:outline-brand-600">
                  <span className="min-w-0 flex-1">
                    <span className="block font-semibold leading-snug wrap-anywhere group-hover:text-brand-700">{f.titre}</span>
                    <span className="mt-0.5 block text-sm text-slate-600">{f.when}</span>
                  </span>
                  {metric !== "formations" && <strong className="shrink-0 text-sm tabular-nums">{show(metric, metric === "quiz" ? f.success : f.note)}</strong>}
                  <svg viewBox="0 0 24 24" aria-hidden="true" className="h-5 w-5 shrink-0 fill-none stroke-slate-500 stroke-2 transition-transform group-aria-expanded:rotate-180"><path d="M6 9l6 6 6-6" /></svg>
                </button>
                {open === f.id && <Detail item={f} />}
              </li>
            ))}
          </ul>
          {!found.length && (
            <div className="py-6 text-sm text-slate-700">
              <p>Aucune IT Masterclass ne correspond{period ? ` en ${period}` : ""}.</p>
              <button type="button" onClick={() => { if (period) choose(null); else setQuery(""); }} className="mt-2 min-h-8 cursor-pointer font-bold text-brand-700 hover:underline">{period ? "Chercher dans toutes les années" : "Effacer la recherche"}</button>
            </div>
          )}
          {!query && found.length > SHOWN && (
            <button type="button" aria-expanded={all} onClick={() => setAll(!all)} className="mt-2 min-h-11 w-full cursor-pointer rounded-full border border-slate-200 text-sm font-bold transition-colors hover:bg-brand-50">
              {all ? "Réduire la liste" : `Voir les ${found.length} IT Masterclass`}
            </button>
          )}
        </div>
      </div>
    </section>
  );
}

function Detail({ item: f }: { item: ExplorerItem }) {
  const facts = [
    { label: "Quiz", value: f.success === null ? "Pas de quiz" : show("quiz", f.success), more: f.rank && f.rank.players > 1 ? `${f.rank.rank}${f.rank.rank === 1 ? "er" : "e"} sur ${f.rank.players}` : null },
    { label: "Note BOX", value: f.note === null ? "À venir" : noteLabel(f.note), more: f.note === null ? null : mention(f.note) },
  ];
  return (
    <div className={`pb-5 ${css.detail}`}>
      <p className="text-sm text-slate-700">{[`Avec ${f.formateur}`, f.lieu].filter(Boolean).join(", ")}</p>
      <dl className="mt-3 grid grid-cols-2 gap-2">
        {facts.map((x) => (
          <div key={x.label} className="rounded-xl bg-slate-50 p-3">
            <dt className="text-xs text-slate-600">{x.label}</dt>
            <dd className="mt-0.5 font-bold tabular-nums">{x.value}{x.more && <span className="block text-xs font-normal text-slate-700">{x.more}</span>}</dd>
          </div>
        ))}
      </dl>
      {f.certification && <p className="mt-3 text-sm"><strong>Certification {f.certification} :</strong> {f.examen === "REUSSI" ? "examen réussi" : f.examen === "ECHEC" ? "examen à repasser" : "résultat attendu"}</p>}
      {f.comment && <p className="mt-3 text-sm leading-6 text-pretty wrap-anywhere">« {f.comment} »</p>}
      {f.available && (
        <Link href={`/attestation/${f.slug}/espace`} className={`mt-4 inline-flex min-h-11 items-center gap-2 rounded-full px-5 text-sm font-bold transition-colors ${f.downloaded ? "border border-slate-300 hover:bg-brand-50" : "bg-[#0c2a45] text-white hover:bg-brand-800"}`}>
          <Icon name={f.downloaded ? "award" : "download"} className="h-4 w-4" />{f.downloaded ? "Voir l’attestation" : "Télécharger l’attestation"}
        </Link>
      )}
    </div>
  );
}

function Trend({ metric, change, word, empty }: { metric: Metric; change: { delta: number; since: number } | null; word: string; empty: string }) {
  const unit = metric === "formations" ? "" : metric === "quiz" ? " pts" : " pt";
  const delta = change && (metric === "note" ? Math.round(change.delta * 10) / 10 : Math.round(change.delta));
  return (
    <span className="mt-2 min-h-8 text-[11px] leading-4 text-slate-600 sm:min-h-4 sm:text-xs">
      {!change ? empty : (delta === 0 ? `Stable ${word} ${change.since}` : <><strong className={delta! > 0 ? "text-emerald-700" : "text-slate-800"}>{delta! > 0 ? "+" : "−"}{Math.abs(delta!).toLocaleString("fr-FR")}{unit}{metric === "note" && Math.abs(delta!) >= 2 ? "s" : ""}</strong> {word} {change.since}</>)}
    </span>
  );
}

// Le nombre glisse vers sa nouvelle valeur quand la période change.
function Count({ value, metric }: { value: number | null; metric: Metric }) {
  const [shown, setShown] = useState(value);
  const from = useRef(value);
  useEffect(() => {
    const start = from.current ?? 0, t0 = performance.now();
    const still = value === null || start === value || matchMedia("(prefers-reduced-motion: reduce)").matches;
    let frame = requestAnimationFrame(function step(t) {
      const p = still ? 1 : Math.min(Math.max((t - t0) / 450, 0), 1);
      const next = value === null ? null : start + (value - start) * (1 - (1 - p) ** 3);
      from.current = next;
      setShown(next);
      if (p < 1) frame = requestAnimationFrame(step);
    });
    return () => cancelAnimationFrame(frame);
  }, [value]);
  return <><span aria-hidden="true">{show(metric, shown)}</span><span className="sr-only">{show(metric, value)}</span></>;
}
