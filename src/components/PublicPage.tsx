import Image from "next/image";
import Link from "next/link";
import { ParticipantFooter } from "./ParticipantHeader";
import { SiteNav } from "./SiteNav";

// Gabarit des pages publiques (Certification, Cours, Partenaire) : menu, fil d'Ariane, grand titre avec
// son introduction, pied de page. Signature commune : une photo des locaux dans l'hexagone du logo.

export const wrap = "mx-auto max-w-6xl px-5 sm:px-8";
export const h2 = "text-[clamp(1.9rem,4vw,3rem)] font-extrabold leading-[1.02] tracking-[-.04em] text-balance";
export const primary = "inline-flex items-center justify-center rounded-full bg-brand-600 px-7 py-3.5 font-bold text-white transition hover:bg-brand-700 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand-600";
export const secondary = "inline-flex items-center justify-center rounded-full bg-white px-7 py-3.5 font-bold text-brand-800 ring-1 ring-brand-200 transition hover:bg-brand-50 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand-600";

export function PublicPage({ crumb, title, lead, actions, visual, children }: { crumb: string; title: string; lead: string; actions?: React.ReactNode; visual: React.ReactNode; children: React.ReactNode }) {
  return (
    <>
      <SiteNav />
      <main className="flex-1 bg-white text-[#0c2a45]">
        <div className="overflow-hidden bg-[linear-gradient(160deg,#d3ecfd,#eef8fe_55%,#fff6d8)]">
          <div className={`${wrap} pb-14 pt-6 sm:pb-20`}>
            <nav aria-label="Fil d’Ariane" className="text-sm">
              <ol className="flex gap-2"><li><Link href="/" className="text-brand-800 underline-offset-4 hover:underline">Accueil</Link></li><li aria-hidden="true" className="text-brand-700">/</li><li aria-current="page" className="text-slate-600">{crumb}</li></ol>
            </nav>
            <div className="mt-8 grid items-center gap-10 md:mt-6 md:grid-cols-[1.35fr_1fr]">
              <div className="hero-rise">
                <h1 className="text-[clamp(2.6rem,6.2vw,5.2rem)] font-extrabold leading-[.97] tracking-[-.05em] text-balance">{title}</h1>
                <p className="mt-6 max-w-[46ch] text-lg leading-8 text-[#0c2a45]/80">{lead}</p>
                {actions && <div className="mt-8 flex flex-wrap gap-3">{actions}</div>}
              </div>
              {visual}
            </div>
          </div>
        </div>
        {children}
      </main>
      <ParticipantFooter />
    </>
  );
}

export function HexPhoto({ src, alt, position = "50% 50%" }: { src: string; alt: string; position?: string }) {
  return (
    <div className="relative mx-auto aspect-[.866] w-full max-w-[17rem] md:max-w-[23rem]">
      <div className="absolute inset-0 translate-x-3 translate-y-4 bg-brand-500 [clip-path:polygon(50%_0,100%_25%,100%_75%,50%_100%,0_75%,0_25%)]" />
      <div className="absolute inset-0 [clip-path:polygon(50%_0,100%_25%,100%_75%,50%_100%,0_75%,0_25%)]">
        <Image src={src} alt={alt} fill preload sizes="(min-width: 768px) 23rem, 17rem" className="object-cover" style={{ objectPosition: position }} />
      </div>
    </div>
  );
}

// Bandeau de fin : une seule action, pour passer à la suite.
export function NextStep({ title, text, children }: { title: string; text: string; children: React.ReactNode }) {
  return (
    <section className={`${wrap} pb-16 sm:pb-24`}>
      <div className="flex flex-col items-start justify-between gap-7 rounded-[2rem] bg-[#ffd23f] p-8 sm:p-12 lg:flex-row lg:items-center">
        <div><h2 className={h2}>{title}</h2><p className="mt-3 max-w-[52ch] text-lg leading-7 text-[#0c2a45]/85">{text}</p></div>
        <div className="flex shrink-0 flex-wrap gap-3">{children}</div>
      </div>
    </section>
  );
}
