"use client";

import { useState } from "react";
import { CubeIcon } from "@/components/Logo";
import { CONTACT } from "@/lib/contact";
import { POLES } from "@/lib/boxa/formations";

type Item = { ref: string; nom: string; domaine: string; duree: string; ville: string; date: string | null; certifiante: boolean; cles: string };

const couleur = (pole: string) => POLES.find((p) => p.nom === pole)?.couleur ?? "#1069a3";
const plain = (text: string) => text.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();

export function FormationCatalog({ formations, initialPole = "" }: { formations: Item[]; initialPole?: string }) {
  const [query, setQuery] = useState(""), [domain, setDomain] = useState(initialPole), [certified, setCertified] = useState(false);
  const words = plain(query).split(/\s+/).filter(Boolean);
  const found = formations.filter((f) => {
    const text = plain([f.ref, f.nom, f.domaine, f.ville, f.cles].join(" "));
    return words.every((w) => text.includes(w)) && (!domain || f.domaine === domain) && (!certified || f.certifiante);
  });
  const reset = () => { setQuery(""); setDomain(""); setCertified(false); };
  const phone = CONTACT.telephones[0];

  return (
    <section aria-label="Catalogue IT Masterclass" className="mx-auto max-w-6xl px-5 py-12 sm:px-8 sm:py-16">
      <h2 className="text-2xl font-extrabold tracking-[-.03em]">Nos cinq pôles</h2>
      {/* Les bandes de l'affiche IT Masterclass, qui servent de filtre. */}
      <ul className="mt-5 grid gap-2 lg:grid-cols-5">
        {POLES.map((p) => {
          const count = formations.filter((f) => f.domaine === p.nom).length;
          const on = domain === p.nom;
          return (
            <li key={p.nom} className="flex">
              <button type="button" disabled={!count} aria-pressed={on} onClick={() => setDomain(on ? "" : p.nom)}
                style={{ background: p.couleur }}
                className={`flex min-h-16 w-full cursor-pointer items-center justify-between gap-3 rounded-2xl px-5 py-3 text-left text-white transition outline-offset-3 focus-visible:outline-2 focus-visible:outline-[#0c2a45] disabled:cursor-default lg:min-h-28 lg:flex-col lg:items-start ${domain && !on ? "opacity-45 hover:opacity-80" : ""} ${on ? "ring-4 ring-[#ffc93c]" : ""} enabled:hover:-translate-y-0.5`}>
                <span className="text-[15px] font-extrabold uppercase leading-tight tracking-wide">{p.nom}</span>
                <span className="shrink-0 text-sm font-semibold text-white/90">{count ? `${count} IT Masterclass` : "Bientôt"}</span>
              </button>
            </li>
          );
        })}
      </ul>

      <form role="search" onSubmit={(e) => e.preventDefault()} className="mt-6 grid gap-3 rounded-[1.75rem] bg-brand-50 p-3 md:grid-cols-[1fr_auto]">
        <input type="search" value={query} onChange={(e) => setQuery(e.target.value)} aria-label="Rechercher une IT Masterclass" placeholder="Sujet, référence ou ville" className="min-w-0 rounded-2xl bg-white px-5 py-4 text-[17px] outline-none ring-1 ring-brand-100 placeholder:text-slate-500 focus:ring-2 focus:ring-brand-500" />
        <label className="flex cursor-pointer items-center gap-3 rounded-2xl bg-white px-5 py-4 font-semibold ring-1 ring-brand-100 has-checked:bg-brand-600 has-checked:text-white has-focus-visible:ring-2 has-focus-visible:ring-brand-500"><input type="checkbox" checked={certified} onChange={(e) => setCertified(e.target.checked)} className="h-4 w-4 accent-[#ffd23f]" />Certifiantes</label>
      </form>
      <p role="status" className="mt-6 flex flex-wrap items-center gap-3 text-slate-600">
        {found.length} IT Masterclass{domain && ` en ${domain}`}
        {domain && <button type="button" onClick={() => setDomain("")} className="min-h-9 cursor-pointer rounded-full bg-white px-4 text-sm font-semibold text-[#0c2a45] ring-1 ring-slate-300 hover:bg-brand-50">Tous les pôles</button>}
      </p>

      {found.length ? (
        <ul className="mt-5 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {found.map((f) => (
            <li key={f.ref} className="flex flex-col overflow-hidden rounded-[1.75rem] bg-white ring-1 ring-slate-200">
              <div style={{ background: couleur(f.domaine) }} className="relative flex min-h-48 flex-col justify-between gap-6 overflow-hidden p-6 text-white">
                <CubeIcon className="absolute -right-5 -top-6 h-36 w-36 opacity-15" />
                <p className="relative text-sm font-bold uppercase tracking-wide">{f.domaine}</p>
                <h2 className="relative text-xl font-extrabold leading-tight tracking-[-.03em] text-balance wrap-anywhere">{f.nom}</h2>
              </div>
              <div className="flex flex-1 flex-col p-6">
                <dl className="space-y-2">
                  {[["Référence", f.ref], ["Durée", f.duree], ["Lieu", f.ville], ["Prochaine date", f.date ?? "À confirmer"]].map(([k, v]) => <div key={k} className="flex justify-between gap-4"><dt className="text-slate-500">{k}</dt><dd className="text-right font-semibold">{v}</dd></div>)}
                </dl>
                <p className="mt-auto flex items-center justify-between gap-3 pt-6">
                  {f.certifiante ? <span className="rounded-full bg-brand-50 px-3 py-1.5 text-sm font-semibold text-brand-800">Certifiante</span> : <span />}
                  {phone && <a href={`tel:${phone.replace(/[^+\d]/g, "")}`} aria-label={`Se renseigner par téléphone sur ${f.nom}`} className="font-bold text-brand-700 underline-offset-4 hover:underline">Se renseigner</a>}
                </p>
              </div>
            </li>
          ))}
        </ul>
      ) : (
        <div className="mt-5 rounded-[1.75rem] bg-brand-50 p-10 text-center">
          <p className="text-xl font-bold">Aucune IT Masterclass ne correspond à cette recherche.</p>
          <button type="button" onClick={reset} className="mt-5 cursor-pointer rounded-full bg-brand-600 px-6 py-3 font-bold text-white hover:bg-brand-700">Voir toutes les IT Masterclass</button>
        </div>
      )}
    </section>
  );
}
