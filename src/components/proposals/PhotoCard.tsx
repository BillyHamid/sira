import Link from "next/link";

export type PhotoChapter = { tag: string; title: string; text: string; cta?: boolean; low?: boolean };

// Texte d'un chapitre posé sur une photo plein écran : carte blanche, toujours lisible.
// `low` : carte basse et large, pour ne pas cacher les visages.
export function PhotoCard({ chapter, first }: { chapter: PhotoChapter; first: boolean }) {
  const low = chapter.low;
  return (
    <div data-chapter="" className="pointer-events-none absolute inset-0 mx-auto flex max-w-[1500px] items-end px-4 pb-24 [perspective:900px] sm:px-12 sm:pb-[8svh]" style={first ? undefined : { visibility: "hidden" }}>
      <div className={`w-full rounded-[2rem] bg-white p-6 text-[#0c2a45] shadow-[0_30px_80px_-30px_rgba(12,42,69,.6)] ${low ? "max-w-[30rem] max-sm:-mb-16 lg:flex lg:max-w-[58rem] lg:items-center lg:justify-between lg:gap-10 lg:px-8" : "max-w-[30rem] sm:p-8"}`}>
        <div><p data-rest="" className="inline-block rounded-full bg-brand-100 px-4 py-1.5 text-sm font-semibold text-brand-800">{chapter.tag}</p>
        <h2 data-title="" className={`${low ? "mt-3 text-[clamp(2rem,3.4vw,3.2rem)]" : "mt-4 text-[clamp(2.1rem,4.2vw,3.9rem)]"} font-extrabold leading-[.98] tracking-[-.05em]`}>{chapter.title}</h2>
        <p data-rest="" className="mt-3 text-[17px] leading-7 text-slate-600">{chapter.text}</p></div>
        {chapter.cta && <Link data-rest="" href="/#formations" className="pointer-events-auto mt-6 inline-block shrink-0 rounded-full bg-brand-600 px-7 py-3.5 font-bold text-white shadow-[0_18px_44px_-12px_rgba(18,131,200,.9)] transition hover:bg-brand-700">Découvrir les formations</Link>}
      </div>
    </div>
  );
}
