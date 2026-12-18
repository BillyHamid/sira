"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";
import { INTRO_CLE } from "@/lib/intro";
import { ARETES_BLEUES, ARETES_NOIRES } from "./Logo";

// Loader d'arrivée sur le site, une fois par visite (onglet) : les 9 arêtes du cube Box.academy
// arrivent de l'extérieur et s'assemblent, puis le nom apparaît et une barre suit le chargement.
// Quand la page est prête (images et polices), le rideau se lève vers le haut.
// Il est dans le HTML envoyé par le serveur, pour couvrir la page dès le premier affichage ;
// le script de lib/intro.ts (dans le <head>) le masque avant tout affichage si la visite l'a déjà vu.

const CLE = INTRO_CLE;
const CENTRE = [238, 330];
const ARETES = [
  ...ARETES_NOIRES.map((a) => ({ a, bleu: false })),
  ...ARETES_BLEUES.map((a) => ({ a, bleu: true })),
];

export function SiteLoader() {
  const chemin = usePathname() ?? "/";
  const ref = useRef<HTMLDivElement>(null);
  const barre = useRef<HTMLSpanElement>(null);
  const masque = chemin.startsWith("/admin");

  useEffect(() => {
    const el = ref.current;
    if (!el || document.documentElement.dataset.intro === "vu") return;
    try { sessionStorage.setItem(CLE, "1"); } catch {}
    const debut = performance.now();
    let fini = false, affiche = 0, raf = 0;
    let sortie: ReturnType<typeof setTimeout> | undefined;

    // Progression : monte vers 90 % pendant le chargement, puis file à 100 %.
    const tick = () => {
      const t = Math.min((performance.now() - debut) / 1400, 1);
      const cible = fini ? 100 : 90 * (1 - Math.pow(1 - t, 3));
      affiche += (cible - affiche) * (fini ? 0.25 : 0.1);
      if (barre.current) barre.current.style.transform = `scaleX(${Math.min(affiche, 100) / 100})`;
      if (!(fini && affiche > 99.5)) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);

    const lever = () => {
      if (fini) return;
      fini = true;
      // Laisse le cube finir de s'assembler (≈ 1,3 s) avant de lever le rideau.
      sortie = setTimeout(() => {
        el.classList.add("site-loader-out");
        setTimeout(() => { el.style.display = "none"; document.documentElement.dataset.intro = "vu"; }, 900);
      }, Math.max(250, 1500 - (performance.now() - debut)));
    };
    const pret = () => Promise.all([document.fonts?.ready, new Promise((r) => (document.readyState === "complete" ? r(null) : window.addEventListener("load", r, { once: true })))]).then(lever);
    pret();
    const limite = setTimeout(lever, 3500); // jamais plus de 3,5 s, même sur une connexion lente
    return () => { cancelAnimationFrame(raf); clearTimeout(limite); clearTimeout(sortie); };
  }, []);

  if (masque) return null;
  return (
    <>
      <div ref={ref} aria-hidden="true" className="site-loader fixed inset-0 z-[2147483600] flex items-center justify-center overflow-hidden bg-[linear-gradient(160deg,#eaf6ff,#cfeafc_55%,#f6fbff)]">
        <div className="site-loader-halo absolute inset-0" />
        <div className="relative flex flex-col items-center">
          <svg viewBox="40 130 396 396" className="h-28 w-28 overflow-visible sm:h-32 sm:w-32" fill="none" strokeWidth="17">
            {ARETES.map(({ a: [x1, y1, x2, y2], bleu }, i) => {
              const mx = (x1 + x2) / 2 - CENTRE[0], my = (y1 + y2) / 2 - CENTRE[1], d = Math.hypot(mx, my) || 1;
              const style = { "--dx": `${(mx / d) * 140}px`, "--dy": `${(my / d) * 140}px`, "--r": `${i % 2 ? 25 : -25}deg`, "--d": `${0.08 + i * 0.09}s` } as React.CSSProperties;
              return <path key={i} d={`M${x1} ${y1} ${x2} ${y2}`} stroke={bleu ? "#1a9cf0" : "#111111"} className={`site-loader-arete ${bleu ? "site-loader-bleue" : ""}`} style={style} />;
            })}
          </svg>
          {/* eslint-disable-next-line @next/next/no-img-element -- image fixe, affichée avant React */}
          <img src="/logo-wordmark.webp" alt="" width={566} height={87} className="site-loader-nom mt-7 h-8 w-auto sm:h-9" />
          <p className="site-loader-nom mt-3 text-[11px] font-semibold uppercase tracking-[.32em] text-[#0c2a45]/60" style={{ animationDelay: "1.15s" }}>Les IT Masterclass de BOX AFRICA</p>
          <div className="mt-8 h-1 w-44 overflow-hidden rounded-full bg-white">
            <span ref={barre} className="block h-full w-full origin-left rounded-full bg-[#1a9cf0]" style={{ transform: "scaleX(0)" }} />
          </div>
        </div>
      </div>
    </>
  );
}
