"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Logo } from "@/components/Logo";
import { CONTACT } from "@/lib/contact";
import { FORMATIONS, POLES } from "@/lib/boxa/formations";

// Habillage de la proposition M : barre du haut, menu déroulant, grand pied de page et petits éléments partagés.

export const wrap = "mx-auto w-full max-w-[76rem] px-5 sm:px-8";
export const ring = "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-600";
export const solid = `inline-flex cursor-pointer items-center justify-center rounded-full bg-brand-600 px-6 py-3 font-bold text-white transition hover:bg-brand-700 ${ring}`;
export const outline = `inline-flex cursor-pointer items-center justify-center rounded-full border border-brand-600 bg-white px-6 py-3 font-bold text-brand-700 transition hover:bg-brand-50 ${ring}`;
export const arrow = `flex h-12 w-12 cursor-pointer items-center justify-center rounded-lg bg-white text-brand-700 ring-1 ring-brand-200 transition hover:bg-brand-600 hover:text-white ${ring}`;

export const plain = (text: string) => text.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();
export const tel = (n: string) => `tel:${n.replace(/[^+\d]/g, "")}`;
export const PHONE = CONTACT.telephones[0];

export const SEARCH = "M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14ZM20 20l-4-4", LEFT = "m15 5-7 7 7 7", RIGHT = "m9 5 7 7-7 7";
const CALL = "M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6 19.8 19.8 0 0 1-3.1-8.7A2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1 1 .4 1.9.7 2.8a2 2 0 0 1-.5 2.1L8.1 9.9a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.8.7a2 2 0 0 1 1.7 2Z";

// `draw` : le trait se dessine à l'arrivée dans l'écran.
export function Icon({ d, className = "h-5 w-5", draw }: { d: string; className?: string; draw?: boolean }) {
  return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className={`shrink-0 ${draw ? "live-icon" : ""} ${className}`}><path d={d} pathLength={draw ? 1 : undefined} /></svg>;
}

// Un lien mène à une page ; un thème filtre le carrousel de formations sur place.
type MenuLink = { label: string; href?: string; theme?: string };
type Props = { themes: string[]; onTheme: (theme: string) => void };
const YOU: MenuLink[] = [{ label: "Un particulier", href: "/catalogue" }, { label: "Une entreprise ou une école", href: "/partenaire" }, { label: "Un participant", href: "/attestation" }];

function MenuItem({ link, onTheme, onNavigate, className }: { link: MenuLink; onTheme: (theme: string) => void; onNavigate?: () => void; className: string }) {
  return link.href
    ? <Link href={link.href} onClick={onNavigate} className={`${className} ${ring}`}>{link.label}</Link>
    : <button type="button" onClick={() => onTheme(link.theme!)} className={`cursor-pointer ${className} ${ring}`}>{link.label}</button>;
}

// Pôles qui ont au moins une IT Masterclass au catalogue, dans l'ordre de l'affiche.
const POLES_ACTIFS = POLES.map((p) => p.nom as string).filter((p) => FORMATIONS.some((f) => f.domaine === p));

// Barre du haut de tout le site public. Sur l'accueil, un pôle filtre le carrousel sur place (onTheme) ;
// ailleurs, il ouvre le catalogue déjà filtré sur ce pôle.
export function PortalHeader({ themes = POLES_ACTIFS, onTheme }: Partial<Props>) {
  const [open, setOpen] = useState(""), [mobile, setMobile] = useState(false);
  const pathname = usePathname();
  const poles: MenuLink[] = themes.map((t) => (onTheme ? { label: t, theme: t } : { label: t, href: `/catalogue?pole=${encodeURIComponent(t)}` }));
  const menus: { label: string; href?: string; links?: MenuLink[] }[] = [
    { label: "IT Masterclass", links: [...poles, { label: "Tout le catalogue", href: "/catalogue" }] },
    { label: "Certifications", href: "/certification" },
    { label: "Vous êtes", links: YOU },
    { label: "Attestation", href: "/attestation" },
    { label: "Partenaires", href: "/partenaire" },
  ];
  // Un seul menu déroulant surligné : le premier qui mène à la page en cours, sauf si un onglet direct y mène déjà.
  const menuActif = menus.some((x) => x.href === pathname) ? "" : menus.find((x) => x.links?.some((l) => l.href?.split("?")[0] === pathname))?.label ?? "";
  const close = () => { setOpen(""); setMobile(false); };
  const header = useRef<HTMLElement>(null);
  // Un clic en dehors referme le menu (Safari ne donne pas le focus aux boutons : onBlur ne suffit pas).
  useEffect(() => {
    if (!open) return;
    const outside = (e: PointerEvent) => { if (!header.current?.contains(e.target as Node)) setOpen(""); };
    document.addEventListener("pointerdown", outside);
    return () => document.removeEventListener("pointerdown", outside);
  }, [open]);
  return (
    <>
      <div className="bg-brand-50 text-sm text-[#0c2a45]">
        <div className={`${wrap} flex min-h-12 items-center justify-between gap-4`}>
          <a href={tel(PHONE)} className={`inline-flex items-center gap-2 font-bold ${ring}`}><Icon d={CALL} className="h-4 w-4" />{PHONE}</a>
          <Link href="/connexion" className={`rounded-md bg-brand-600 px-4 py-2 font-bold text-white transition hover:bg-brand-700 ${ring}`}>Se connecter</Link>
        </div>
      </div>
      <header ref={header} onKeyDown={(e) => { if (e.key === "Escape") close(); }} onBlur={(e) => { if (!e.currentTarget.contains(e.relatedTarget)) setOpen(""); }} className="sticky top-0 z-40 border-b border-brand-100 bg-white text-[#0c2a45]">
        <nav aria-label="Navigation principale" className={`${wrap} flex min-h-16 flex-wrap items-center justify-between gap-x-6 lg:min-h-[4.5rem]`}>
          <Link href="/" aria-label="Box.academy, accueil"><Logo /></Link>
          <button type="button" aria-expanded={mobile} aria-controls="portail-menu" onClick={() => setMobile(!mobile)} className={`cursor-pointer rounded-lg bg-brand-50 px-4 py-2.5 font-bold lg:hidden ${ring}`}>{mobile ? "Fermer" : "Menu"}</button>
          <ul id="portail-menu" className={`w-full flex-col pb-4 lg:flex lg:w-auto lg:flex-row lg:gap-1 lg:pb-0 ${mobile ? "flex max-h-[70dvh] overflow-y-auto lg:overflow-visible" : "hidden"}`}>
            {menus.map((m) => (
              <li key={m.label} className="relative border-t border-brand-50 lg:border-0">
                {m.links
                  ? <button type="button" aria-expanded={open === m.label} onClick={() => setOpen(open === m.label ? "" : m.label)} className={`flex w-full cursor-pointer items-center justify-between gap-1.5 rounded-lg px-3 py-3 font-semibold transition hover:text-brand-700 lg:py-2 ${menuActif === m.label ? "text-brand-700" : ""} ${ring}`}>{m.label}<Icon d="m6 9 6 6 6-6" className={`h-4 w-4 transition ${open === m.label ? "rotate-180" : ""}`} /></button>
                  : <Link href={m.href!} onClick={close} aria-current={pathname === m.href ? "page" : undefined} className={`block rounded-lg px-3 py-3 font-semibold transition hover:text-brand-700 aria-[current=page]:bg-brand-50 aria-[current=page]:text-brand-700 lg:py-2 ${ring}`}>{m.label}</Link>}
                {m.links && open === m.label && (
                  <ul className="pb-3 pl-3 lg:absolute lg:left-0 lg:top-full lg:mt-4 lg:w-72 lg:rounded-xl lg:bg-white lg:p-2 lg:shadow-[0_30px_60px_-24px_rgba(12,42,69,.5)] lg:ring-1 lg:ring-brand-100">
                    {m.links.map((l) => <li key={l.label}><MenuItem link={l} onTheme={(t) => { close(); onTheme?.(t); }} onNavigate={close} className="block w-full rounded-lg px-4 py-2.5 text-left hover:bg-brand-50" /></li>)}
                  </ul>
                )}
              </li>
            ))}
          </ul>
        </nav>
      </header>
    </>
  );
}

export function PortalFooter({ themes, onTheme }: Props) {
  const columns: { name: string; links: MenuLink[] }[] = [
    { name: "Nos pôles", links: themes.map((t) => ({ label: t, theme: t })) },
    { name: "Se former", links: [{ label: "Catalogue", href: "/catalogue" }, { label: "Certifications", href: "/certification" }, { label: "Former mon équipe", href: "/partenaire" }] },
    { name: "Déjà participant", links: [{ label: "Mon espace", href: "/connexion" }, { label: "Mon attestation", href: "/attestation" }] },
  ];
  return (
    <footer className="bg-brand-100 text-[#0c2a45]">
      <div className={`${wrap} grid gap-10 py-14 sm:grid-cols-2 lg:grid-cols-[1.3fr_1fr_1fr_1fr]`}>
        <div className="rounded-xl bg-white/60 p-7"><Logo /><p className="mt-5 font-bold">Nous contacter</p><ul className="mt-2 space-y-1">{CONTACT.telephones.map((n) => <li key={n}><a href={tel(n)} className={`text-lg font-semibold text-brand-800 underline-offset-4 hover:underline ${ring}`}>{n}</a></li>)}</ul></div>
        {columns.map((c) => <div key={c.name}><h2 className="font-extrabold">{c.name}</h2><ul className="mt-3">{c.links.map((l) => <li key={l.label}><MenuItem link={l} onTheme={onTheme} className="inline-block py-1.5 text-left underline-offset-4 hover:underline" /></li>)}</ul></div>)}
      </div>
      <div className={`${wrap} pb-6`}><div className="flex flex-wrap justify-between gap-3 border-t border-brand-200 pt-6 text-sm"><span>BOX AFRICA · Apprendre. Progresser. Aller plus loin.</span><Link href="/admin" className="underline-offset-4 hover:underline">Espace organisateur</Link></div></div>
    </footer>
  );
}
