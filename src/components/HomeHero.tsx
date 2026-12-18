import Link from "next/link";
import { ImmersiveScene } from "./ImmersiveScene";
import { Logo } from "./Logo";
import { HomeIntro } from "./HomeIntro";

// Première image du site : scène 3D plein écran + message + appel à l'action.
// Les textes apparaissent après l'intro (voir .hero-rise dans globals.css).
const rise = (delay: number) => ({ "--d": `${delay}s` }) as React.CSSProperties;

export function HomeHero({ count }: { count: number }) {
  return (
    <section className="relative isolate h-[100svh] min-h-[680px] overflow-hidden bg-[#07121f] text-white">
      <HomeIntro />
      <ImmersiveScene />
      <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 bottom-0 h-[58%] bg-linear-to-t from-[#06101c] via-[#06101c]/65 to-transparent" />
      <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 h-36 bg-linear-to-b from-[#06101c]/70 to-transparent" />

      <div className="pointer-events-none relative z-10 flex h-full flex-col justify-between px-6 py-7 sm:px-12 sm:py-10">
        <div className="hero-rise flex items-start justify-between" style={rise(1.5)}>
          <Link href="/" className="pointer-events-auto" aria-label="Box.academy — Accueil">
            <Logo tone="light" />
          </Link>
          <a href="#formations" className="pointer-events-auto flex items-center gap-3 rounded-full border border-white/20 bg-white/5 px-4 py-2 font-mono text-xs uppercase tracking-widest text-white/90 backdrop-blur transition hover:border-brand-300 hover:bg-white/10">
            IT Masterclass <span aria-hidden="true">↗</span>
          </a>
        </div>

        <div className="mt-auto pb-4">
          <p className="hero-rise inline-flex items-center gap-2 font-mono text-[10px] uppercase tracking-[.25em] text-brand-200" style={rise(1.65)}>
            <span aria-hidden="true" className="h-px w-8 bg-brand-300" />
            IT Masterclass / BOX AFRICA
          </p>

          <h1 className="mt-5 text-[clamp(2.6rem,7vw,6.2rem)] font-semibold leading-[.98] tracking-[-.05em]">
            <span className="hero-rise block" style={rise(1.8)}>Apprendre. Progresser.</span>
            <span className="hero-rise block bg-linear-to-r from-brand-200 via-brand-400 to-brand-500 bg-clip-text text-transparent" style={rise(1.95)}>
              Aller plus loin.
            </span>
          </h1>

          <div className="mt-8 flex flex-wrap items-center gap-x-8 gap-y-6">
            <a
              href="#formations"
              className="hero-rise pointer-events-auto group inline-flex items-center gap-4 rounded-full bg-brand-500 py-3 pl-7 pr-3 text-[15px] font-semibold text-white shadow-[0_10px_40px_-8px_rgba(28,156,229,.75)] transition hover:bg-brand-400 hover:shadow-[0_14px_50px_-6px_rgba(69,175,236,.9)] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand-300"
              style={rise(2.15)}
            >
              Découvrir les IT Masterclass
              <span aria-hidden="true" className="flex h-9 w-9 items-center justify-center rounded-full bg-white/20 text-lg transition group-hover:translate-y-0.5 group-hover:bg-white group-hover:text-brand-700">↓</span>
            </a>

            <p className="hero-rise max-w-xs text-sm leading-6 text-slate-300" style={rise(2.3)}>
              Retrouvez votre session, partagez votre avis et accédez à votre attestation.
              <span className="mt-2 flex items-center gap-2 font-mono text-[11px] uppercase tracking-widest text-brand-200">
                <span aria-hidden="true" className="relative flex h-2 w-2">
                  <span className="hero-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400/70" />
                  <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-400" />
                </span>
                {String(count).padStart(2, "0")} IT Masterclass ouverte{count > 1 ? "s" : ""}
              </span>
            </p>
          </div>
        </div>

        <div className="hero-rise flex justify-between border-t border-white/15 pt-4 font-mono text-[9px] uppercase tracking-widest text-slate-400" style={rise(2.4)}>
          <span>Évaluation · Quiz · Attestation</span>
          <span className="hidden sm:inline">Faire défiler pour découvrir</span>
          <span>BOX / 01</span>
        </div>
      </div>
    </section>
  );
}
