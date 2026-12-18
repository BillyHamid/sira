import { CubeSky } from "./CubeSky";
import { HomeIntro } from "./HomeIntro";
import { ScrollStage } from "./ScrollStage";

// Première image du site, « Ciel de cubes » : une volée de cubes laqués flotte dans le ciel, puis
// s'assemble en un grand cube au fil du défilement. Chaque étape du parcours s'affiche à gauche.
// Avec `count` (page d'accueil) : loader et bouton vers les formations, visibles à chaque étape.

const STEPS = [
  { tag: "Box.academy, par BOX AFRICA", title: <>Une IT Masterclass,<br /><span className="text-brand-500">un seul geste.</span></>, text: "Évaluez, jouez, téléchargez : tout se passe depuis votre téléphone. Faites défiler pour voir." },
  { tag: "01 / 03", title: <>Donnez votre <span className="text-brand-500">avis</span></>, text: "8 critères à noter, un commentaire libre. Quelques minutes, 100 % anonyme." },
  { tag: "02 / 03", title: <>Jouez <span className="text-brand-500">en direct</span></>, text: "Testez vos acquis avec tout le groupe et regardez le classement bouger en temps réel." },
  { tag: "03 / 03", title: <>Recevez votre <span className="text-brand-500">attestation</span></>, text: "Votre nom est inscrit automatiquement. Aperçu, puis téléchargement sécurisé." },
];

const rise = (delay: number) => ({ "--d": `${delay}s` }) as React.CSSProperties;

export function HomeCubes({ count }: { count?: number }) {
  const home = count !== undefined;
  return (
    <section aria-label="Votre parcours">
      {home && <HomeIntro />}
      <ScrollStage heightVh={460} steps={4}>
        <div className="cubes-sticky text-[#0c2a45]">
          <div aria-hidden="true" className="absolute inset-x-0 bottom-0 h-40 bg-linear-to-b from-transparent to-slate-50" />
          <CubeSky />
          <div className="pointer-events-none relative mx-auto h-full max-w-6xl px-5 sm:px-8">
            {STEPS.map((s, i) => { const Title = i === 0 ? "h1" : "h2"; return (
              <div
                key={s.tag}
                className="cubes-step pt-24 md:max-w-[46%] md:pt-0"
                style={{ opacity: `var(--a${i}, ${i === 0 ? 1 : 0})`, transform: `translateY(calc((1 - var(--a${i}, ${i === 0 ? 1 : 0})) * 34px))` }}
              >
                <p className="inline-flex w-fit items-center gap-2 rounded-full bg-white/90 px-3.5 py-1.5 font-mono text-[11px] font-semibold uppercase tracking-[.2em] text-brand-700 shadow-sm">
                  <span className="h-1.5 w-1.5 rounded-full bg-brand-500" />{s.tag}
                </p>
                <Title className="mt-5 text-[clamp(2.4rem,6vw,5.2rem)] font-extrabold leading-[.98] tracking-[-.05em]">{s.title}</Title>
                <p className="mt-5 max-w-md text-[17px] leading-8 text-slate-600">{s.text}</p>
              </div>
            ); })}
          </div>
          {home && <div className="pointer-events-none absolute inset-0 mx-auto flex max-w-6xl flex-col justify-end px-5 py-6 sm:px-8 sm:py-8">
            <div className="hero-rise flex flex-wrap items-center gap-x-6 gap-y-3" style={rise(1.1)}>
              <a href="#formations" className="pointer-events-auto group inline-flex items-center gap-4 rounded-full bg-brand-600 py-2.5 pl-7 pr-2.5 text-[15px] font-semibold text-white shadow-[0_14px_40px_-10px_rgba(18,131,200,.8)] transition hover:bg-brand-700 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand-600">
                Découvrir les IT Masterclass
                <span aria-hidden="true" className="flex h-9 w-9 items-center justify-center rounded-full bg-white/20 text-lg transition group-hover:translate-y-0.5">↓</span>
              </a>
              <p className="flex items-center gap-2 rounded-full bg-white/90 px-4 py-2 text-sm font-semibold"><span aria-hidden="true" className="h-2 w-2 rounded-full bg-emerald-500" />{count} IT Masterclass ouverte{count > 1 ? "s" : ""}</p>
            </div>
          </div>}
          <div className={`pointer-events-none absolute inset-x-0 bottom-6 justify-center ${home ? "hidden lg:flex" : "flex"}`} aria-hidden="true">
            <div className="flex h-11 w-7 justify-center rounded-full border-2 border-brand-500/50 pt-2"><span className="h-2 w-1 animate-bounce rounded-full bg-brand-500" /></div>
          </div>
        </div>
      </ScrollStage>
    </section>
  );
}
