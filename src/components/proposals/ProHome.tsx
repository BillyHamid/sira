"use client";

import Image, { type StaticImageData } from "next/image";
import Link from "next/link";
import { useRef, useState } from "react";
import { h2, NextStep, primary, secondary, wrap } from "@/components/PublicPage";
import { ParticipantFooter } from "@/components/ParticipantHeader";
import { CONTACT } from "@/lib/contact";
import { PartnerLogos } from "./PartnerLogos";
import fortinet from "../../../public/partenaires/fortinet.png";
import microsoft from "../../../public/partenaires/microsoft.png";

// Proposition K — « L'écran pro » : accueil d'organisme de certification, sans 3D. On cherche d'abord,
// on voit la vraie équipe, puis le catalogue par thème. Les dates ne sont pas affichées : elles se demandent.

export type Certification = { ref: string; code: string; nom: string; theme: string; marque: string; duree: string; lieu: string; cles: string };

const BRAND_LOGO: Record<string, StaticImageData> = { Microsoft: microsoft, Fortinet: fortinet };
const EXPERIENCE = [
  { title: "Vous pratiquez en salle", text: "Une grande table, un écran et un formateur avec vous, du premier au dernier jour." },
  { title: "Vous testez vos acquis", text: "Un quiz en direct montre ce qui est compris et ce qu’il faut revoir." },
  { title: "Vous repartez avec une preuve", text: "Votre attestation, à votre nom, se télécharge depuis votre espace." },
];

const plain = (text: string) => text.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();
const tel = (n: string) => `tel:${n.replace(/[^+\d]/g, "")}`;

export function ProHome({ certifications }: { certifications: Certification[] }) {
  const themes = [...new Set(["Cybersécurité", ...certifications.map((c) => c.theme)])];
  const [query, setQuery] = useState(""), [open, setOpen] = useState(false), [theme, setTheme] = useState(themes[0]), [picked, setPicked] = useState("");
  const catalogue = useRef<HTMLElement>(null);

  const words = plain(query).split(/\s+/).filter(Boolean);
  const found = words.length ? certifications.filter((c) => { const t = plain(`${c.nom} ${c.ref} ${c.marque} ${c.theme} ${c.cles}`); return words.every((w) => t.includes(w)); }) : [];
  const show = (next: string, ref = "") => { setTheme(next); setPicked(ref); setOpen(false); catalogue.current?.scrollIntoView(); };

  return (
    <main className="flex-1 bg-white text-[#0c2a45]">
      {/* Première image : la recherche à gauche, l'équipe à droite dans une facette du cube. */}
      <section className="relative z-10 overflow-x-clip bg-[#e9f5fd]">
        <div className="grid grid-cols-1 lg:min-h-[40rem] lg:grid-cols-[1.12fr_1fr]">
          <div className="relative z-10 flex min-w-0 flex-col justify-center px-5 pb-10 pt-12 sm:px-8 lg:py-16 lg:pl-[max(2rem,calc((100vw-72rem)/2+2rem))] lg:pr-24">
            <h1 className="text-[clamp(2.3rem,4vw,3.75rem)] font-extrabold leading-[1.03] tracking-[-.045em]">Préparez votre certification près de chez vous.</h1>
            <p className="mt-6 max-w-[44ch] text-lg leading-8 text-[#0c2a45]/80">Microsoft, Fortinet, ISO, PRINCE2, TOGAF : quelques jours en salle, avec un formateur, à Ouagadougou, Koudougou ou Abidjan.</p>

            <form role="search" onSubmit={(e) => { e.preventDefault(); if (found[0]) show(found[0].theme, found[0].ref); }} onBlur={(e) => { if (!e.currentTarget.contains(e.relatedTarget)) setOpen(false); }} onKeyDown={(e) => { if (e.key === "Escape") setOpen(false); }} className="relative mt-8 max-w-xl">
              <div className="flex items-center gap-2 rounded-2xl bg-white p-2 shadow-[0_22px_50px_-26px_rgba(12,42,69,.6)] ring-1 ring-brand-200 focus-within:ring-2 focus-within:ring-brand-600">
                <input type="search" value={query} onFocus={() => setOpen(true)} onChange={(e) => { setQuery(e.target.value); setOpen(true); }} aria-label="Rechercher une certification" placeholder="Power BI, 27001…" className="min-w-0 flex-1 bg-transparent px-3 sm:px-4 py-3 text-[17px] outline-none placeholder:text-slate-500" />
                <button type="submit" className="cursor-pointer rounded-xl bg-brand-600 px-4 py-3.5 font-bold text-white transition hover:bg-brand-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-600 sm:px-5">Rechercher</button>
              </div>
              {open && words.length > 0 && (
                <div className="absolute inset-x-0 top-full z-20 mt-2 overflow-hidden rounded-2xl bg-white p-2 shadow-[0_30px_60px_-24px_rgba(12,42,69,.6)] ring-1 ring-brand-200">
                  <p role="status" className={found.length ? "sr-only" : "px-4 py-3 leading-7"}>{found.length ? `${found.length} résultat${found.length > 1 ? "s" : ""}` : <>Aucune certification trouvée. Appelez-nous au <a href={tel(CONTACT.telephones[0])} className="whitespace-nowrap font-bold text-brand-700">{CONTACT.telephones[0]}</a>.</>}</p>
                  {found.slice(0, 5).map((c) => (
                    <button key={c.ref} type="button" onClick={() => show(c.theme, c.ref)} className="flex w-full cursor-pointer items-baseline justify-between gap-4 rounded-xl px-4 py-3 text-left hover:bg-brand-50 focus-visible:bg-brand-50 focus-visible:outline-2 focus-visible:outline-brand-600">
                      <span className="font-bold">{c.nom}</span><span className="shrink-0 text-sm text-slate-600">{c.marque}</span>
                    </button>
                  ))}
                </div>
              )}
            </form>
            <ul className="mt-5 flex max-w-xl flex-wrap gap-2">
              {themes.map((t) => <li key={t}><button type="button" onClick={() => show(t)} className="cursor-pointer rounded-full bg-white px-4 py-2 text-sm font-semibold text-brand-800 ring-1 ring-brand-200 transition hover:bg-brand-600 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-600">{t}</button></li>)}
            </ul>
          </div>

          <div className="pro-facets relative min-h-[21rem] sm:min-h-[28rem]">
            <div aria-hidden="true" className="pro-facet absolute inset-0 -translate-y-5 bg-[#ffd23f] lg:-translate-x-12 lg:translate-y-0" />
            <div aria-hidden="true" className="pro-facet absolute inset-0 -translate-y-2.5 bg-brand-500 lg:-translate-x-6 lg:translate-y-0" />
            <div className="pro-facet absolute inset-0"><Image src="/locaux/equipe.webp" alt="L’équipe à l’accueil de Box.academy" fill preload sizes="(min-width: 1024px) 50vw, 100vw" className="object-cover object-[62%_40%]" /></div>
          </div>
        </div>
      </section>

      <PartnerLogos />

      {/* Catalogue : un thème à la fois, une ligne par certification. */}
      <section ref={catalogue} id="certifications" className={`${wrap} scroll-mt-12 py-16 sm:py-24`}>
        <div className="flex flex-wrap items-end justify-between gap-5"><h2 className={`${h2} max-w-[16ch]`}>Quelle certification visez-vous ?</h2><Link href="/catalogue" className="font-bold text-brand-700 underline-offset-4 hover:underline">Voir tout le catalogue →</Link></div>
        <div className="mt-10 grid grid-cols-1 gap-8 lg:grid-cols-[17rem_1fr] lg:gap-12">
          <div role="group" aria-label="Thèmes" className="-mx-5 flex gap-2 overflow-x-auto px-5 pb-1 [scrollbar-width:none] lg:mx-0 lg:flex-col lg:px-0">
            {themes.map((t) => (
              <button key={t} type="button" aria-pressed={t === theme} onClick={() => { setTheme(t); setPicked(""); }} className={`flex shrink-0 cursor-pointer items-center justify-between gap-4 rounded-2xl px-5 py-3.5 text-left font-bold transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-600 lg:py-4 ${t === theme ? "bg-brand-600 text-white" : "bg-brand-50 text-brand-900 hover:bg-brand-100"}`}>
                {t}<span className={`text-sm font-semibold ${t === theme ? "text-white" : "text-brand-800"}`}>{certifications.filter((c) => c.theme === t).length}</span>
              </button>
            ))}
          </div>
          <ul key={theme} className="pro-rows border-t border-brand-100 lg:min-h-[27rem]">
            {certifications.filter((c) => c.theme === theme).map((c) => (
              <li key={c.ref} className={`grid grid-cols-[5.5rem_1fr] items-center gap-x-5 gap-y-4 border-b border-brand-100 px-2 py-6 transition-colors sm:grid-cols-[6.5rem_1fr_auto] ${picked === c.ref ? "bg-[#fff3c4]" : ""}`}>
                <span className="flex h-12 items-center">{BRAND_LOGO[c.marque] ? <Image src={BRAND_LOGO[c.marque]} alt={c.marque} sizes="100px" className="max-h-10 w-auto max-w-full object-contain" /> : <span className="text-xl font-extrabold tracking-tight text-brand-700">{c.marque}</span>}</span>
                <div className="min-w-0"><h3 className="text-xl font-bold leading-snug tracking-tight">{c.nom}</h3><p className="mt-1 text-slate-600">{[c.code, c.duree, c.lieu].filter(Boolean).join(", ")}</p></div>
                <a href={tel(CONTACT.telephones[0])} aria-label={`Demander les dates : ${c.nom}`} className="col-start-2 justify-self-start rounded-full px-5 py-2.5 font-bold text-brand-700 ring-1 ring-brand-300 transition hover:bg-brand-600 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-600 sm:col-start-3">Demander les dates</a>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="bg-[#e9f5fd]">
        <div className={`${wrap} grid items-center gap-10 py-16 sm:py-24 lg:grid-cols-[1.15fr_1fr] lg:gap-16`}>
          <div className="relative aspect-[4/3] overflow-hidden rounded-[2rem]"><Image src="/locaux/salle-logo.webp" alt="La salle de formation de Box.academy" fill sizes="(min-width: 1024px) 36rem, 100vw" className="object-cover object-[80%_50%]" /></div>
          <div>
            <h2 className={h2}>Une vraie salle, un vrai suivi.</h2>
            <dl className="mt-8 space-y-6">{EXPERIENCE.map((e) => <div key={e.title} className="border-l-4 border-brand-500 pl-5"><dt className="text-lg font-bold">{e.title}</dt><dd className="mt-1 leading-7 text-[#0c2a45]/80">{e.text}</dd></div>)}</dl>
          </div>
        </div>
      </section>

      <section className={`${wrap} grid gap-12 py-16 sm:py-24 md:grid-cols-2 md:gap-0 md:divide-x md:divide-brand-200`}>
        <div className="md:pr-14"><h2 className={h2}>Pour votre carrière</h2><p className="mt-4 max-w-[40ch] text-lg leading-8 text-slate-600">Choisissez votre formation, participez, puis retrouvez votre attestation dans votre espace.</p><Link href="/catalogue" className={`${primary} mt-7`}>Voir le catalogue</Link></div>
        <div className="md:pl-14"><h2 className={h2}>Pour votre équipe</h2><p className="mt-4 max-w-[40ch] text-lg leading-8 text-slate-600">Une session réservée à votre groupe, sur le sujet dont votre entreprise a besoin.</p><Link href="/partenaire" className={`${secondary} mt-7`}>Former mon équipe</Link></div>
      </section>

      <NextStep title="Une question sur une date ou un tarif ?" text="L’équipe BOX AFRICA vous répond par téléphone.">{CONTACT.telephones.map((n) => <a key={n} href={tel(n)} className={`${primary} whitespace-nowrap`}>{n}</a>)}</NextStep>
      <ParticipantFooter />
    </main>
  );
}
