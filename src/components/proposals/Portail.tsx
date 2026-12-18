"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { CONTACT } from "@/lib/contact";
import { POLES } from "@/lib/boxa/formations";
import { CityMap, type Ville } from "./CityMap";
import { PartnerLogos } from "./PartnerLogos";
import { Certificate, Ranking, Rating } from "./PlatformArt";
import { CountUp, HeroPhotos, PhotoCube, TravelingCube, useEntrances, useReducedMotion, useTypedPlaceholder } from "./PortailMotion";
import { arrow, Icon, LEFT, outline, PHONE, plain, PortalFooter, PortalHeader, RIGHT, ring, SEARCH, solid, tel, wrap } from "./PortailShell";

// Proposition M — « Le portail formation » : l'organisation de la page d'accueil d'ORSYS (ordre et rôle des blocs),
// avec les contenus, photos et couleurs de Box.academy. Tous les chiffres sont calculés depuis le catalogue.

export type Formation = { ref: string; nom: string; theme: string; duree: string; ville: string; date: string | null; certification: string; cles: string };

const title = "text-[clamp(1.9rem,4vw,3.1rem)] font-extrabold leading-[1.06] tracking-[-.035em]";

const NEEDS = [
  { icon: "M12 7v5l3 2M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18Z", start: "Je veux apprendre", accent: "par la pratique", name: "IT Masterclass en salle", points: ["Quelques jours, avec un formateur à vos côtés", "Un quiz en direct pour vérifier ce qui est acquis", "Une attestation à votre nom à la fin"], main: { label: "Trouver mon IT Masterclass", href: "/catalogue" } },
  { icon: "M16 20v-1.5a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4V20M9 11a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7ZM22 20v-1.5a4 4 0 0 0-3-3.9M16 4.1a3.5 3.5 0 0 1 0 6.8", start: "Je veux former", accent: "toute mon équipe", name: "Session réservée à votre groupe", points: ["Le sujet, les dates et le lieu se décident ensemble", "Pour les entreprises, les écoles et les associations"], main: { label: "Former mon équipe", href: "/partenaire" }, other: { label: "Nous appeler", href: tel(PHONE) } },
  { icon: "M12 15a6 6 0 1 0 0-12 6 6 0 0 0 0 12ZM8.5 14 7 21l5-2.6L17 21l-1.5-7", start: "Je prépare", accent: "une certification reconnue", name: "IT Masterclass certifiante", points: ["Microsoft, Fortinet, ISO, PRINCE2, TOGAF", "Un programme préparé pour la certification visée"], main: { label: "Voir les certifications", href: "/certification" } },
];
const SLIDES = [
  { title: "Un quiz où toute la salle joue.", text: "Chacun répond depuis son téléphone et le classement bouge à chaque question.", tone: "bg-[#fff0b3]", art: <Ranking /> },
  { title: "Votre avis fait progresser l’IT Masterclass.", text: "Quelques critères à noter à la fin, de façon anonyme.", tone: "bg-[#cfeafc]", art: <Rating /> },
  { title: "Votre attestation, sans attendre un courrier.", text: "Elle se vérifie puis s’enregistre en PDF depuis votre espace.", tone: "bg-[#bdf0df]", art: <Certificate /> },
];
const EXAMPLES = ["Power BI", "ISO 27001", "FortiGate", "TOGAF", "Abidjan"];
const GUIDES = [
  { tag: "Catalogue", title: "Comparer les IT Masterclass, les durées et les lieux", href: "/catalogue", photo: "/locaux/salle-logo.webp", alt: "La salle de formation", position: "70% 50%" },
  { tag: "Attestation", title: "Comment obtenir son attestation, étape par étape", href: "/attestation", photo: "/locaux/salon.webp", alt: "Le salon d’accueil", position: "60% 70%" },
  { tag: "Certification", title: "Quelles certifications peut-on préparer ?", href: "/certification", photo: "/locaux/cafe-fenetre.webp", alt: "Un coin des locaux de Box.academy", position: "50% 50%" },
];

// Villes où BOX AFRICA forme, affichées sous le grand titre (liste donnée par BOX AFRICA,
// plus large que les villes des sessions actuellement au catalogue).
const VILLES: Ville[] = [
  { nom: "Ouagadougou", pays: "Burkina Faso" },
  { nom: "Koudougou", pays: "Burkina Faso" },
  { nom: "Abidjan", pays: "Côte d’Ivoire" },
  { nom: "Niamey", pays: "Niger" },
  { nom: "Bamako", pays: "Mali" },
  { nom: "Tunis", pays: "Tunisie" },
  { nom: "Dubaï", pays: "Émirats arabes unis" },
];
const VILLES_PRESENCE = VILLES.map((v) => v.nom);
const PAYS = [...new Set(VILLES.map((v) => v.pays))];
// Nombres écrits en toutes lettres dans le titre de la carte.
const EN_LETTRES = ["zéro", "une", "deux", "trois", "quatre", "cinq", "six", "sept", "huit", "neuf", "dix"];
const enLettres = (n: number, feminin = true) => { const m = EN_LETTRES[n] ?? String(n); return feminin || m !== "une" ? m : "un"; };
const majuscule = (t: string) => t.charAt(0).toUpperCase() + t.slice(1);
const listeFr = (mots: string[]) => mots.length > 1 ? `${mots.slice(0, -1).join(", ")} et ${mots.at(-1)}` : mots.join("");

export function Portail({ formations }: { formations: Formation[] }) {
  // Les pôles de l’affiche IT Masterclass, dans son ordre, sans pôle vide.
  const themes = POLES.map((p) => p.nom as string).filter((p) => formations.some((f) => f.theme === p));
  const [theme, setTheme] = useState(""), [picked, setPicked] = useState(""), [slide, setSlide] = useState(0);
  const [paused, setPaused] = useState(false), playing = !useReducedMotion() && !paused;
  const root = useRef<HTMLDivElement>(null), list = useRef<HTMLElement>(null), track = useRef<HTMLUListElement>(null), needs = useRef<HTMLOListElement>(null);
  useEntrances(root);
  useEffect(() => {
    if (!playing) return;
    const t = setTimeout(() => setSlide((s) => (s + 1) % SLIDES.length), 5500);
    return () => clearTimeout(t);
  }, [playing, slide]);

  // Filtre le carrousel et y emmène le visiteur ; `ref` met une formation précise en avant.
  const show = (next: string, ref = "") => {
    setTheme(next);
    setPicked(ref);
    list.current?.scrollIntoView();
    requestAnimationFrame(() => {
      const ul = track.current, card = ref ? ul?.querySelector<HTMLElement>(`[data-ref="${ref}"]`) : null;
      if (ul) ul.scrollLeft = card ? card.offsetLeft - ul.offsetLeft : 0;
    });
  };
  const move = (way: number) => track.current?.scrollBy({ left: way * track.current.clientWidth * 0.8, behavior: "smooth" });
  const shown = formations.filter((f) => !theme || f.theme === theme);
  // Chiffres donnés par BOX AFRICA ; « plus » ajoute le signe + devant le nombre.
  const stats: [number, string, boolean][] = [
    [2000, "IT Masterclass", true], [POLES.length, "pôles", false],
    [VILLES_PRESENCE.length, "villes", false], [20, "partenaires", true],
  ];

  return (
    <div ref={root} data-playing={playing} className="live">
      <PortalHeader themes={themes} onTheme={show} />
      <main className="flex-1 bg-white text-[#0c2a45]">
        {/* Recherche sur grande photo */}
        <section className="relative z-10 bg-brand-100 lg:py-11">
          <div className="relative h-60 sm:h-80 lg:absolute lg:inset-0 lg:h-full">
            <HeroPhotos playing={playing} paused={!playing} onPause={() => setPaused(!paused)} />
          </div>
          <div className={`${wrap} pointer-events-none relative z-10 -mt-14 pb-10 lg:mt-0 lg:pb-0`}>
            <div className="hero-rise pointer-events-auto max-w-[52rem] rounded-2xl bg-white p-6 shadow-[0_30px_70px_-40px_rgba(12,42,69,.7)] sm:p-10 lg:bg-white/94 lg:p-12">
              <h1 className="text-[clamp(1.8rem,4.3vw,3.45rem)] font-extrabold uppercase leading-[1.04] tracking-[-.035em] text-brand-800">Formez-vous <span className="text-brand-500 sm:whitespace-nowrap">près de chez vous</span></h1>
              <p className="mt-4 text-[clamp(1.2rem,2.3vw,1.9rem)] font-light leading-snug text-brand-800">À {VILLES_PRESENCE.slice(0, -1).join(", ")} et {VILLES_PRESENCE.at(-1)}.</p>
              <Search formations={formations} onPick={show} playing={playing} />
              <ul aria-label="Nos pôles" className="mt-6 flex flex-wrap gap-2.5">
                {themes.map((t) => <li key={t}><button type="button" onClick={() => show(t)} className={`cursor-pointer rounded-full border border-brand-500 bg-white px-4 py-2 text-sm font-semibold text-brand-800 transition hover:bg-brand-600 hover:text-white ${ring}`}>{t}</button></li>)}
              </ul>
            </div>
          </div>
        </section>

        {/* Présentation et chiffres */}
        <section className="bg-[linear-gradient(115deg,#fff_35%,#d6eefc)]">
          <div className={`${wrap} grid items-center gap-12 py-16 sm:py-24 lg:grid-cols-[1.1fr_1fr] lg:gap-20`}>
            <div data-anim="left">
              <h2 className={`${title} text-brand-800`}>Avec Box.academy, apprenez <span className="text-brand-500">en pratiquant</span></h2>
              <p className="mt-6 max-w-[46ch] text-lg leading-8 text-[#0c2a45]/85">Un formateur dans la salle, des exercices, un quiz en direct et un espace personnel pour retrouver vos résultats. Seul ou avec votre équipe, vous savez où vous en êtes.</p>
              <div className="mt-8 flex flex-wrap gap-3"><Link href="/catalogue" className={solid}>Voir le catalogue</Link><Link href="/partenaire" className={outline}>Former mon équipe</Link></div>
            </div>
            <dl data-anim="list" className="grid grid-cols-2 gap-3 sm:gap-5">
              {stats.map(([n, label, plus], i) => <div key={label} style={{ "--i": i } as React.CSSProperties} className="flex flex-col-reverse items-center justify-center gap-2 rounded-2xl bg-white/75 px-3 py-8 text-center ring-1 ring-white sm:py-11"><dt className="font-semibold leading-snug">{label}</dt><dd className="whitespace-nowrap text-[clamp(2rem,10.5vw,3rem)] font-extrabold tracking-[-.05em] text-brand-700 sm:text-6xl"><CountUp to={n} plus={plus} /></dd></div>)}
            </dl>
          </div>
        </section>

        {/* Trois besoins en quinconce */}
        <section>
          <div className="bg-brand-600"><h2 data-anim="left" className={`${wrap} ${title} py-12 uppercase text-white sm:py-16`}>Que cherchez‑vous ?</h2></div>
          <div className="relative lg:bg-[linear-gradient(90deg,transparent_68%,var(--color-brand-50)_68%)]">
            <TravelingCube list={needs} />
            <div className="live-cube-auto flex justify-center pt-20 [--s:9.5rem] lg:hidden"><PhotoCube /></div>
            <ol ref={needs} className={`${wrap} relative space-y-16 py-16 sm:py-24 lg:space-y-52 lg:py-32`}>
              {NEEDS.map((n, i) => (
                <li key={n.name} data-anim={i % 2 ? "right" : "left"} className={`max-w-[41rem] lg:w-[58%] ${i % 2 ? "lg:ml-auto lg:rounded-2xl lg:bg-white lg:p-10" : ""}`}>
                  <div className="flex items-start gap-5">
                    <span className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-[#ffd23f] sm:h-20 sm:w-20"><Icon draw d={n.icon} className="h-9 w-9 sm:h-11 sm:w-11" /></span>
                    <h3 className="text-[clamp(1.5rem,3.1vw,2.5rem)] font-extrabold leading-[1.12] tracking-[-.03em] text-brand-800">{n.start} <span className="text-brand-500">{n.accent}</span></h3>
                  </div>
                  <p className="mt-6 text-xl font-bold">{n.name}</p>
                  <ul className="mt-3 space-y-2 text-lg leading-7 text-[#0c2a45]/85">{n.points.map((p) => <li key={p} className="flex gap-3"><span aria-hidden="true" className="mt-2.5 h-2 w-2 shrink-0 rounded-full bg-brand-500" />{p}</li>)}</ul>
                  <div className="mt-6 flex flex-wrap gap-3"><Link href={n.main.href} className={solid}>{n.main.label}</Link>{n.other && <a href={n.other.href} className={outline}>{n.other.label}</a>}</div>
                </li>
              ))}
            </ol>
          </div>
        </section>

        {/* Carrousel des formations */}
        <section ref={list} id="formations" className="scroll-mt-16 bg-[#fff6d8]">
          <div className={`${wrap} py-16 sm:py-20`}>
            <div className="flex flex-wrap items-end justify-between gap-6"><h2 className={`${title} text-brand-800`}>Choisissez <span className="text-brand-600">votre IT Masterclass</span></h2><Link href="/catalogue" className={solid}>Toutes les IT Masterclass</Link></div>
            <div role="group" aria-label="Filtrer par pôle" className="mt-8 flex flex-wrap gap-2">
              {["", ...themes].map((t) => <button key={t} type="button" aria-pressed={t === theme} onClick={() => { setTheme(t); setPicked(""); if (track.current) track.current.scrollLeft = 0; }} className={`cursor-pointer rounded-full px-4 py-2 text-sm font-bold transition ${ring} ${t === theme ? "bg-brand-600 text-white" : "bg-white text-brand-800 hover:bg-brand-100"}`}>{t || "Toutes"}</button>)}
            </div>
            <ul ref={track} data-anim="list" tabIndex={0} aria-label="IT Masterclass" className={`-mx-5 mt-6 flex snap-x scroll-px-5 gap-4 overflow-x-auto px-5 py-2 [scrollbar-width:none] sm:mx-0 sm:scroll-px-1 sm:px-1 ${ring}`}>
              {shown.map((f, i) => (
                <li key={`${theme}${f.ref}`} data-ref={f.ref} style={{ "--i": Math.min(i, 5) } as React.CSSProperties} className={`flex min-h-80 w-[17.1rem] shrink-0 snap-start flex-col rounded-xl bg-white p-6 transition-shadow hover:shadow-[0_26px_44px_-30px_rgba(12,42,69,.8)] ${picked === f.ref ? "ring-3 ring-brand-600" : "ring-1 ring-brand-200"}`}>
                  <p className="text-sm font-semibold text-slate-600">{f.theme}</p>
                  <span aria-hidden="true" className="mt-3 block h-1 w-8 rounded-full bg-[#ffd23f]" />
                  <h3 className="mt-5 text-xl font-bold leading-snug tracking-[-.02em] text-brand-800">{f.nom}</h3>
                  {f.certification && <p className="mt-4"><span className="rounded-md bg-brand-50 px-2.5 py-1 text-sm font-bold text-brand-800">Certification {f.certification}</span></p>}
                  <div className="mt-auto pt-6"><div className="border-t border-brand-100 pt-4"><p className="font-semibold">{f.duree}, {f.ville}</p><p className="mt-1">{f.date ?? <a href={tel(PHONE)} aria-label={`Demander les dates : ${f.nom}`} className="font-bold text-brand-700 underline-offset-4 hover:underline">Demander les dates</a>}</p></div></div>
                </li>
              ))}
            </ul>
            {shown.length > 1 && (
              <div className={`mt-5 flex gap-2 ${shown.length < 5 ? "lg:hidden" : ""}`}>
                <button type="button" aria-label="IT Masterclass précédentes" onClick={() => move(-1)} className={arrow}><Icon d={LEFT} /></button>
                <button type="button" aria-label="IT Masterclass suivantes" onClick={() => move(1)} className={arrow}><Icon d={RIGHT} /></button>
              </div>
            )}
          </div>
        </section>

        {/* Carte */}
        <section className={`${wrap} grid items-center gap-10 py-16 sm:py-24 lg:grid-cols-[1fr_1.15fr]`}>
          <div data-anim="left">
            <h2 className={`${title} text-brand-800`}>{majuscule(enLettres(VILLES.length))} villes, <span className="text-brand-500">{enLettres(PAYS.length, false)} pays</span></h2>
            <p className="mt-5 max-w-[46ch] text-lg leading-8 text-[#0c2a45]/85">De Ouagadougou, notre siège, nous formons en Afrique de l’Ouest, au Maghreb et au Moyen-Orient : {listeFr(PAYS)}. Pour un groupe, parlez-nous du lieu qui vous arrange.</p>
            <dl className="mt-8 grid border-t border-brand-100 sm:grid-cols-2 sm:gap-x-8">
              {VILLES.map((v) => {
                const n = formations.filter((f) => f.ville === v.nom).length;
                return (
                  <div key={v.nom} className="flex items-baseline justify-between gap-4 border-b border-brand-100 py-3.5">
                    <dt><span className="block text-lg font-bold leading-tight">{v.nom}</span><span className="text-sm text-slate-600">{v.pays}</span></dt>
                    <dd className={`shrink-0 text-sm font-semibold ${n ? "text-brand-700" : "text-slate-500"}`}>{n ? `${n} IT Masterclass` : "Sur demande"}</dd>
                  </div>
                );
              })}
            </dl>
          </div>
          <div data-anim="map"><CityMap villes={VILLES} /></div>
        </section>

        {/* Diaporama de la plateforme */}
        <section aria-roledescription="carrousel" aria-label="La plateforme Box.academy" className="bg-brand-50">
          <div className={`${wrap} py-16 sm:py-20`}>
            <h2 data-anim="up" className={`${title} text-center text-brand-800`}>Pendant et <span className="text-brand-500">après l’IT Masterclass</span></h2>
            <div aria-live={playing ? "off" : "polite"} className="mt-10 grid">
              {SLIDES.map((s, i) => (
                <div key={s.title} inert={i !== slide} className={`grid overflow-hidden rounded-2xl bg-white transition-opacity duration-500 [grid-area:1/1] md:grid-cols-2 ${i === slide ? "" : "opacity-0"}`}>
                  <div className="flex flex-col justify-center p-7 sm:p-12"><h3 className="text-[clamp(1.6rem,3vw,2.5rem)] font-extrabold leading-[1.1] text-balance tracking-[-.03em] text-brand-800">{s.title}</h3><p className="mt-4 max-w-[38ch] text-lg leading-8 text-[#0c2a45]/85">{s.text}</p></div>
                  <div aria-hidden="true" className={`order-first flex h-64 items-center justify-center md:order-last md:h-96 ${s.tone}`}><div className="flex h-40 w-52 scale-110 items-center justify-center md:scale-[1.45]">{i === slide && s.art}</div></div>
                </div>
              ))}
            </div>
            <div className="mt-6 flex items-center justify-center gap-4">
              <button type="button" aria-label="Précédent" onClick={() => setSlide((slide + SLIDES.length - 1) % SLIDES.length)} className={arrow}><Icon d={LEFT} /></button>
              <span className="min-w-24 text-center font-bold tabular-nums">{slide + 1} / {SLIDES.length}<span aria-hidden="true" className="mt-1.5 block h-1.5 overflow-hidden rounded-full bg-brand-100"><span key={slide} className="live-progress block h-full rounded-full bg-brand-500" /></span></span>
              <button type="button" aria-label="Suivant" onClick={() => setSlide((slide + 1) % SLIDES.length)} className={arrow}><Icon d={RIGHT} /></button>
            </div>
          </div>
        </section>

        {/* Guides en mosaïque */}
        <section className={`${wrap} py-16 sm:py-24`}>
          <h2 data-anim="left" className={`${title} text-brand-800`}>Bien préparer <span className="text-brand-500">son IT Masterclass</span></h2>
          <ul data-anim="list" className="mt-9 grid gap-4 md:grid-cols-2">
            {GUIDES.map((g, i) => (
              <li key={g.title} style={{ "--i": i } as React.CSSProperties}>
                <Link href={g.href} className={`group relative flex aspect-[16/11] items-end overflow-hidden rounded-xl md:aspect-[16/9] ${ring}`}>
                  <Image src={g.photo} alt={g.alt} fill sizes="(min-width: 768px) 38rem, 100vw" className="object-cover transition duration-700 group-hover:scale-105" style={{ objectPosition: g.position }} />
                  <span className="relative w-full bg-brand-700 px-6 py-4 text-white"><span className="block text-sm font-semibold">{g.tag}</span><span className="mt-1 block text-lg font-bold leading-snug">{g.title}</span></span>
                </Link>
              </li>
            ))}
            <li style={{ "--i": 3 } as React.CSSProperties} className="flex flex-col items-start justify-center rounded-xl border-2 border-brand-500 p-8 sm:p-10"><p className="text-[clamp(1.5rem,2.6vw,2.1rem)] font-extrabold leading-tight tracking-[-.03em] text-brand-800">Vous ne trouvez pas la réponse ?</p><p className="mt-3 text-lg">Notre équipe vous répond par téléphone.</p><a href={tel(PHONE)} className={`${solid} mt-6`}>{PHONE}</a></li>
          </ul>
        </section>

        {/* Qui sommes-nous */}
        <section className="bg-[linear-gradient(115deg,#eef8fe_20%,#fff_55%,#d6eefc)]">
          <div className={`${wrap} py-16 sm:py-24`}>
            <div data-anim="up" className="relative h-60 overflow-hidden rounded-2xl sm:h-[27rem]"><Image src="/locaux/accueil.webp" alt="L’accueil de Box.academy et son enseigne lumineuse" fill sizes="(min-width: 1216px) 76rem, 100vw" className="object-cover object-[50%_32%]" /></div>
            <div className="relative px-1 sm:px-10">
              <h2 data-anim="name" className="-mt-[.5em] text-[clamp(3.2rem,12vw,9.5rem)] font-extrabold uppercase leading-none tracking-[-.06em] text-brand-600"><span className="sr-only">Box Africa</span><span aria-hidden="true">{[..."Box Africa"].map((c, i) => (c === " " ? " " : <span key={i} className="live-letter" style={{ "--i": i } as React.CSSProperties}>{c}</span>))}</span><span className="mt-3 block text-[clamp(1.5rem,3.6vw,3rem)] normal-case tracking-[-.035em] text-brand-800">Le centre de formation derrière Box.academy</span></h2>
              <p className="mt-6 max-w-[58ch] text-lg leading-8 text-[#0c2a45]/85">BOX AFRICA forme aux métiers du numérique, à la gestion de projet et à la gouvernance. Box.academy est sa plateforme : le catalogue, les quiz, les avis et les attestations s’y retrouvent au même endroit.</p>
              <Link href="/partenaire" className={`${solid} mt-8`}>Découvrir nos partenaires</Link>
            </div>
          </div>
        </section>
        <PartnerLogos moving />
      </main>
      <PortalFooter themes={themes} onTheme={show} />
    </div>
  );
}

function Search({ formations, onPick, playing }: { formations: Formation[]; onPick: (theme: string, ref: string) => void; playing: boolean }) {
  const [query, setQuery] = useState(""), [open, setOpen] = useState(false), input = useRef<HTMLInputElement>(null);
  useTypedPlaceholder(input, EXAMPLES, playing && !open);
  const words = plain(query).split(/\s+/).filter(Boolean);
  const found = words.length ? formations.filter((f) => { const t = plain([f.nom, f.ref, f.theme, f.ville, f.certification, f.cles].join(" ")); return words.every((w) => t.includes(w)); }) : [];
  const pick = (f: Formation) => { setOpen(false); onPick(f.theme, f.ref); };
  return (
    <form role="search" onSubmit={(e) => { e.preventDefault(); if (found[0]) pick(found[0]); }} onBlur={(e) => { if (!e.currentTarget.contains(e.relatedTarget)) setOpen(false); }} onKeyDown={(e) => { if (e.key === "Escape") setOpen(false); }} className="relative mt-7">
      <label htmlFor="portail-recherche" className="font-bold text-brand-800">Trouvez votre IT Masterclass</label>
      <div className="mt-2.5 flex items-center rounded-full bg-white p-1.5 pl-5 shadow-[0_14px_40px_-22px_rgba(12,42,69,.7)] ring-1 ring-brand-300 focus-within:ring-2 focus-within:ring-brand-600">
        <input ref={input} id="portail-recherche" type="search" value={query} onFocus={() => setOpen(true)} onChange={(e) => { setQuery(e.target.value); setOpen(true); }} placeholder="Power BI, ISO, Abidjan…" className="min-w-0 flex-1 bg-transparent py-3 text-[17px] outline-none placeholder:text-slate-500" />
        <button type="submit" aria-label="Rechercher" className={`flex h-12 w-12 shrink-0 cursor-pointer items-center justify-center rounded-full bg-brand-600 text-white transition hover:bg-brand-700 ${ring}`}><Icon d={SEARCH} /></button>
      </div>
      {open && words.length > 0 && (
        <div className="absolute inset-x-0 top-full z-20 mt-2 rounded-2xl bg-white p-2 shadow-[0_30px_60px_-24px_rgba(12,42,69,.6)] ring-1 ring-brand-200">
          <p role="status" className={found.length ? "sr-only" : "px-4 py-3 leading-7"}>{found.length ? `${found.length} résultat${found.length > 1 ? "s" : ""}` : <>Aucune IT Masterclass trouvée. Appelez-nous au <a href={tel(PHONE)} className="whitespace-nowrap font-bold text-brand-700">{CONTACT.telephones[0]}</a>.</>}</p>
          {found.slice(0, 5).map((f) => <button key={f.ref} type="button" onClick={() => pick(f)} className={`flex w-full cursor-pointer items-baseline justify-between gap-4 rounded-xl px-4 py-3 text-left hover:bg-brand-50 ${ring}`}><span className="font-bold">{f.nom}</span><span className="shrink-0 text-sm text-slate-600">{f.ville}</span></button>)}
        </div>
      )}
    </form>
  );
}
