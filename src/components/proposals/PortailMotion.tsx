"use client";

import Image from "next/image";
import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";
import { CubeIcon } from "@/components/Logo";
import { Icon, ring } from "./PortailShell";

// Mouvements de la proposition M. Tout est en CSS (styles `.live-*` dans proposals.css) ; le JavaScript ne fait
// que déclencher. Sans JavaScript ou avec « réduire les animations », la page reste complète et immobile.

const QUERY = "(prefers-reduced-motion: reduce)";
const subscribe = (cb: () => void) => { const m = matchMedia(QUERY); m.addEventListener("change", cb); return () => m.removeEventListener("change", cb); };
export const useReducedMotion = () => useSyncExternalStore(subscribe, () => matchMedia(QUERY).matches, () => false);

// Les éléments [data-anim] jouent leur entrée une fois, quand ils arrivent à l'écran.
export function useEntrances(root: React.RefObject<HTMLElement | null>) {
  useEffect(() => {
    const el = root.current;
    if (!el || matchMedia(QUERY).matches) return;
    const seen = new IntersectionObserver((entries) => entries.forEach((e) => {
      if (!e.isIntersecting && e.boundingClientRect.top > 0) return;
      e.target.setAttribute("data-in", "");
      seen.unobserve(e.target);
    }), { rootMargin: "0px 0px -14% 0px" });
    el.setAttribute("data-live", "");
    el.querySelectorAll("[data-anim]").forEach((n) => seen.observe(n));
    return () => { seen.disconnect(); el.removeAttribute("data-live"); };
  }, [root]);
}

// `plus` : affiche « +2 000 » (chiffre minimum, en milliers à la française).
export function CountUp({ to, plus = false }: { to: number; plus?: boolean }) {
  const [n, setN] = useState(to), ref = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    if (!ref.current || matchMedia(QUERY).matches) return;
    let frame = 0, start = 0;
    const tick = (t: number) => {
      start ||= t;
      const p = Math.min(1, (t - start) / 1300);
      setN(Math.round(to * (1 - (1 - p) ** 3)));
      if (p < 1) frame = requestAnimationFrame(tick);
    };
    const seen = new IntersectionObserver(([e]) => { if (e.isIntersecting) { seen.disconnect(); frame = requestAnimationFrame(tick); } }, { threshold: 0.6 });
    seen.observe(ref.current);
    return () => { seen.disconnect(); cancelAnimationFrame(frame); };
  }, [to]);
  const texte = (v: number) => `${plus ? "+" : ""}${v.toLocaleString("fr-FR")}`;
  return <span ref={ref}><span aria-hidden="true">{texte(n)}</span><span className="sr-only">{plus ? `plus de ${to.toLocaleString("fr-FR")}` : to}</span></span>;
}

// Le champ de recherche écrit des exemples tant qu'on ne s'en sert pas.
export function useTypedPlaceholder(input: React.RefObject<HTMLInputElement | null>, terms: string[], playing: boolean) {
  const key = terms.join("|");
  useEffect(() => {
    const el = input.current;
    if (!el || !playing) return;
    const words = key.split("|"), initial = el.placeholder;
    let word = 0, letters = 0, erase = false, timer = 0;
    const step = () => {
      const w = words[word];
      letters += erase ? -1 : 1;
      el.placeholder = w.slice(0, letters) || " ";
      let wait = erase ? 35 : 85;
      if (!erase && letters === w.length) { erase = true; wait = 1700; } else if (erase && letters <= 0) { erase = false; word = (word + 1) % words.length; wait = 300; }
      timer = window.setTimeout(step, wait);
    };
    timer = window.setTimeout(step, 1800);
    return () => { clearTimeout(timer); el.placeholder = initial; };
  }, [input, key, playing]);
}

const PLACES = [
  { name: "La salle de formation", src: "/locaux/salle.webp", position: "50% 55%" },
  { name: "L’accueil", src: "/locaux/accueil.webp", position: "55% 40%" },
  { name: "Le salon", src: "/locaux/salon.webp", position: "60% 70%" },
  { name: "Le coin café", src: "/locaux/cafe-fenetre.webp", position: "50% 50%" },
];

// Grande photo : la suivante s'ouvre dans l'hexagone du logo.
export function HeroPhotos({ playing, paused, onPause }: { playing: boolean; paused: boolean; onPause: () => void }) {
  const [shot, setShot] = useState({ now: 0, before: -1 }), [ready, setReady] = useState(false);
  const photos = useRef<HTMLDivElement>(null);
  // On attend que la photo soit prête : sinon l'hexagone s'ouvrirait sur du vide.
  const go = useCallback((next: number) => {
    const img = photos.current?.querySelectorAll("img")[next];
    if (img) img.decode().catch(() => {}).then(() => setShot((s) => (s.now === next ? s : { now: next, before: s.now })));
  }, []);
  useEffect(() => { const t = setTimeout(() => setReady(true), 1500); return () => clearTimeout(t); }, []);
  useEffect(() => {
    if (!playing || !ready) return;
    const t = setTimeout(() => go((shot.now + 1) % PLACES.length), 5500);
    return () => clearTimeout(t);
  }, [playing, ready, shot.now, go]);
  return (
    <>
      <div ref={photos} className="absolute inset-0 overflow-hidden">
        {PLACES.map((p, i) => (i === 0 || ready) && (
          <div key={p.src} aria-hidden={i !== shot.now} className={`absolute inset-0 ${i === shot.now ? `z-[2] ${shot.before >= 0 ? "live-hex" : ""}` : i === shot.before ? "z-[1]" : "invisible"}`}>
            <Image src={p.src} alt={`${p.name} de Box.academy`} fill preload={i === 0} loading={i ? "eager" : undefined} sizes="100vw" className={`object-cover ${i === shot.now || i === shot.before ? "live-zoom" : ""}`} style={{ objectPosition: p.position }} />
          </div>
        ))}
      </div>
      <div className="absolute right-3 top-3 z-10 flex items-center gap-1 rounded-full bg-white py-1 pl-4 pr-1 text-sm font-bold text-[#0c2a45] lg:bottom-6 lg:right-6 lg:top-auto">
        <span className="mr-2 hidden sm:inline">{PLACES[shot.now].name}</span>
        {PLACES.map((p, i) => <button key={p.src} type="button" aria-label={`Voir ${p.name.toLowerCase()}`} aria-pressed={i === shot.now} onClick={() => go(i)} className={`flex h-9 w-6 cursor-pointer items-center justify-center rounded-md ${ring}`}><span className={`block h-4 w-3.5 transition [clip-path:polygon(50%_0,100%_25%,100%_75%,50%_100%,0_75%,0_25%)] ${i === shot.now ? "scale-125 bg-brand-600" : "bg-brand-200 hover:bg-brand-400"}`} /></button>)}
        <button type="button" onClick={onPause} aria-label={paused ? "Relancer les animations" : "Mettre les animations en pause"} className={`ml-1 flex h-9 w-9 cursor-pointer items-center justify-center rounded-full bg-brand-50 text-brand-700 transition hover:bg-brand-100 ${ring}`}><Icon d={paused ? "M8 5v14l11-7Z" : "M9 5v14M15 5v14"} className="h-4 w-4" /></button>
      </div>
    </>
  );
}

// Cube de photos en CSS 3D. Sa taille vient de --s.
export function PhotoCube() {
  const faces = ["salle", "accueil", "salon", "cafe-fenetre"];
  return (
    <div aria-hidden="true" className="live-cube">
      <div className="live-cube-spin">
        {faces.map((f, i) => <div key={f} className="live-cube-face" style={{ transform: `rotateY(${i * 90}deg) translateZ(calc(var(--s) / 2))` }}><Image src={`/locaux/${f}.webp`} alt="" fill sizes="20rem" className="object-cover" /></div>)}
        {[90, -90].map((a) => <div key={a} className={`live-cube-face flex items-center justify-center ${a > 0 ? "bg-[#ffd23f]" : "bg-brand-500"}`} style={{ transform: `rotateX(${a}deg) translateZ(calc(var(--s) / 2))` }}><CubeIcon className="h-1/2 w-1/2" /></div>)}
      </div>
    </div>
  );
}

// Le cube accompagne la lecture : il saute dans l'espace libre, en face du besoin affiché, en tournant avec le défilement.
export function TravelingCube({ list }: { list: React.RefObject<HTMLOListElement | null> }) {
  const mover = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const box = mover.current, ol = list.current;
    if (!box || !ol) return;
    const still = matchMedia(QUERY).matches;
    let frame = 0;
    const place = () => {
      frame = 0;
      const area = ol.getBoundingClientRect(), middle = innerHeight / 2;
      if (area.bottom < -200 || area.top > innerHeight + 200) return;
      const rows = [...ol.children].map((li) => li.getBoundingClientRect());
      const hops = rows.slice(1).map((r, i) => {
        const gap = (rows[i].bottom + r.top) / 2, t = Math.min(1, Math.max(0, (middle - gap) / 240 + 0.5));
        return t * t * (3 - 2 * t);
      });
      const side = hops.reduce((s, h, i) => s + (i % 2 ? h : -h), 1); // 1 = à droite, 0 = à gauche
      const shrink = hops.reduce((s, h) => s - 1.7 * h * (1 - h), 1);
      const pad = parseFloat(getComputedStyle(ol).paddingLeft), free = area.width - 2 * pad - rows[0].width;
      const x = area.left - box.parentElement!.getBoundingClientRect().left + pad + free / 2 + side * rows[0].width;
      box.style.transform = `translateX(${x}px) translateX(-50%) scale(${still ? 1 : shrink})`;
      box.style.setProperty("--turn", still ? "0deg" : `${(middle - area.top) * -0.3}deg`);
    };
    const ask = () => { frame ||= requestAnimationFrame(place); };
    place();
    addEventListener("scroll", ask, { passive: true });
    addEventListener("resize", ask);
    return () => { removeEventListener("scroll", ask); removeEventListener("resize", ask); cancelAnimationFrame(frame); };
  }, [list]);
  return <div className="pointer-events-none absolute inset-0 hidden lg:block"><div ref={mover} className="live-travel sticky w-max"><PhotoCube /></div></div>;
}
