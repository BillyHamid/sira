import Link from "next/link";
import { ProposalBar } from "@/components/proposals/ProposalBar";

// Proposition B — « Cartes empilées » : un bandeau de gros mots défile, puis de grandes cartes
// colorées s'empilent les unes sur les autres pendant le défilement. Chaque carte porte une
// mini-animation vivante. Univers clair, très coloré.

const Star = () => <svg viewBox="0 0 24 24" className="pb-s" aria-hidden="true"><path d="M12 2l2.9 6.6 7.1.6-5.4 4.7 1.6 7-6.2-3.7-6.2 3.7 1.6-7L2 9.2l7.1-.6z" /></svg>;

const WORDS = ["Avis", "Quiz", "Attestation", "Direct", "Anonyme"];

export default function PropositionB() {
  return (
    <>
      <ProposalBar current="b" />

      <section className="overflow-hidden pb-6 pt-14 sm:pt-20">
        <div className="mx-auto max-w-6xl px-5 sm:px-8">
          <p className="inline-flex items-center gap-2 rounded-full bg-brand-100 px-3.5 py-1.5 font-mono text-[11px] font-semibold uppercase tracking-[.2em] text-brand-700"><span className="h-1.5 w-1.5 rounded-full bg-brand-500" />Proposition B</p>
          <h1 className="mt-6 max-w-4xl text-[clamp(2.6rem,7vw,6.2rem)] font-extrabold leading-[.96] tracking-[-.055em]">
            Trois étapes.<br /><span className="text-brand-500">Zéro friction.</span>
          </h1>
        </div>
        <div className="pb-marquee-wrap mt-10" aria-hidden="true">
          <div className="pb-marquee">
            {[0, 1].flatMap((n) => WORDS.map((w, i) => <span key={`${n}-${i}`} className={i % 3 === 0 ? "f" : i % 3 === 1 ? "o" : "y"}>{w} ✦</span>))}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-5 pb-20 pt-10 sm:px-8">
        {/* 01 — azur */}
        <article className="pb-card bg-linear-to-br from-brand-500 to-brand-300 text-white" style={{ "--i": 0 } as React.CSSProperties}>
          <span aria-hidden="true" className="pb-big">01</span>
          <div className="relative">
            <p className="font-mono text-xs font-semibold uppercase tracking-[.25em] text-white/80">Étape 01</p>
            <h2 className="mt-3 text-[clamp(2.2rem,5vw,4.2rem)] font-extrabold leading-[1] tracking-[-.045em]">Donnez votre avis</h2>
            <p className="mt-4 max-w-md text-[17px] leading-8 text-white/90">8 critères à noter du bout du doigt, un commentaire libre. Quelques minutes, 100 % anonyme.</p>
          </div>
          <div className="relative mx-auto w-full max-w-sm rounded-3xl bg-white p-6 text-[#0c2a45] shadow-[0_30px_70px_-25px_rgba(12,42,69,.5)]" aria-hidden="true">
            <p className="font-mono text-[10px] font-semibold uppercase tracking-widest text-brand-600">Évaluation</p>
            <div className="mt-4 space-y-4">
              {["Méthode pédagogique", "Contenu du programme", "Animation"].map((label, r) => (
                <div key={label}>
                  <p className="text-sm font-semibold">{label}</p>
                  <div className="mt-1.5 flex gap-1.5">{[0, 1, 2, 3, 4].map((k) => <span key={k} style={{ "--k": k, "--r": r } as React.CSSProperties}><Star /></span>)}</div>
                </div>
              ))}
            </div>
            <div className="mt-6 rounded-xl bg-brand-500 py-2.5 text-center text-sm font-semibold text-white">Envoyer</div>
            <span className="pb-float absolute -right-4 -top-4 rounded-2xl bg-[#ffc93c] px-3 py-1.5 text-xs font-bold shadow-lg" style={{ "--r": "6deg" } as React.CSSProperties}>100 % anonyme</span>
          </div>
        </article>

        {/* 02 — jaune soleil */}
        <article className="pb-card bg-linear-to-br from-[#ffd23f] to-[#ffe99a] text-[#0c2a45]" style={{ "--i": 1 } as React.CSSProperties}>
          <span aria-hidden="true" className="pb-big">02</span>
          <div className="relative">
            <p className="font-mono text-xs font-semibold uppercase tracking-[.25em] text-[#0c2a45]/70">Étape 02</p>
            <h2 className="mt-3 text-[clamp(2.2rem,5vw,4.2rem)] font-extrabold leading-[1] tracking-[-.045em]">Jouez en direct</h2>
            <p className="mt-4 max-w-md text-[17px] leading-8 text-[#0c2a45]/80">Le quiz s&apos;affiche sur grand écran : chacun répond, le classement bouge en temps réel.</p>
          </div>
          <div className="relative mx-auto w-full max-w-sm rounded-3xl bg-white p-5 shadow-[0_30px_70px_-25px_rgba(12,42,69,.45)]" aria-hidden="true">
            <div className="mb-3 flex items-center justify-between">
              <span className="inline-flex items-center gap-2 rounded-full bg-rose-50 px-2.5 py-1 font-mono text-[10px] font-bold uppercase tracking-widest text-rose-600"><span className="h-1.5 w-1.5 rounded-full bg-rose-500" />Direct</span>
              <span className="font-mono text-[10px] uppercase tracking-widest text-slate-400">Classement</span>
            </div>
            {[
              { n: "Awa", w: 1, c: "from-brand-400 to-brand-600", dy: "100%", pts: 120 },
              { n: "Ibrahim", w: .84, c: "from-[#ffc93c] to-[#ffb300]", dy: "-100%", pts: 100 },
              { n: "Mariam", w: .66, c: "from-[#7ee0c3] to-[#34c9a1]", dy: "0%", pts: 80 },
              { n: "Souleymane", w: .44, c: "from-[#ff9d8f] to-[#ff6b5a]", dy: "0%", pts: 50 },
            ].map((r, k) => (
              <div key={r.n} className="pb-lead flex h-12 items-center gap-3" style={{ "--dy": r.dy } as React.CSSProperties}>
                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-slate-100 font-mono text-[11px] font-bold">{k + 1}</span>
                <div className="min-w-0 flex-1">
                  <div className="flex justify-between text-[11px] font-semibold"><span>{r.n}</span><span className="font-mono text-slate-400">{r.pts}</span></div>
                  <div className="mt-1 h-2.5 overflow-hidden rounded-full bg-slate-100"><div className={`pb-barw h-full rounded-full bg-linear-to-r ${r.c}`} style={{ "--w": r.w, "--k": k } as React.CSSProperties} /></div>
                </div>
              </div>
            ))}
            <span className="pb-float absolute -left-4 -top-4 rounded-2xl bg-brand-500 px-3 py-1.5 text-xs font-bold text-white shadow-lg" style={{ "--r": "-6deg" } as React.CSSProperties}>🏆 +120 pts</span>
          </div>
        </article>

        {/* 03 — menthe */}
        <article className="pb-card bg-linear-to-br from-[#7ee0c3] to-[#c9f5e8] text-[#0c2a45]" style={{ "--i": 2 } as React.CSSProperties}>
          <span aria-hidden="true" className="pb-big">03</span>
          <div className="relative">
            <p className="font-mono text-xs font-semibold uppercase tracking-[.25em] text-[#0c2a45]/70">Étape 03</p>
            <h2 className="mt-3 text-[clamp(2.2rem,5vw,4.2rem)] font-extrabold leading-[1] tracking-[-.045em]">Recevez votre attestation</h2>
            <p className="mt-4 max-w-md text-[17px] leading-8 text-[#0c2a45]/80">Votre nom est inscrit automatiquement. Aperçu, puis téléchargement sécurisé.</p>
          </div>
          <div className="relative mx-auto w-full max-w-sm" aria-hidden="true">
            <div className="relative -rotate-2 overflow-hidden rounded-2xl bg-white p-6 shadow-[0_30px_70px_-25px_rgba(12,42,69,.5)]">
              <p className="text-center font-mono text-[9px] font-semibold uppercase tracking-[.3em] text-brand-600">Box.academy</p>
              <p className="mt-2 text-center text-lg font-extrabold tracking-tight text-brand-600">ATTESTATION DE FORMATION</p>
              <p className="mt-4 text-center text-xs text-slate-500">décernée à</p>
              <p className="mx-auto mt-1 w-4/5 border-b-2 border-slate-200 pb-1 text-center text-xl font-bold">Awa Traoré</p>
              <div className="mt-5 space-y-2">{["88%", "70%", "80%"].map((w, i) => <span key={i} className="anim-cert-line mx-auto block h-1.5 rounded-full bg-slate-200" style={{ width: w, "--delay": `${i * .4}s` } as React.CSSProperties} />)}</div>
              <div className="anim-cert-seal absolute bottom-4 right-4 flex h-14 w-14 items-center justify-center rounded-full bg-linear-to-br from-[#ffd23f] to-[#ff9f1c] shadow-lg ring-4 ring-white">
                <svg viewBox="0 0 24 24" className="h-7 w-7 text-white" fill="none" stroke="currentColor" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5" /></svg>
              </div>
              <div className="h-8" />
            </div>
            <div className="pb-float mx-auto mt-4 w-fit rounded-full bg-brand-600 px-6 py-2.5 text-sm font-semibold text-white shadow-xl" style={{ "--r": "0deg" } as React.CSSProperties}>⬇ Télécharger mon attestation</div>
          </div>
        </article>

        {/* CTA — corail */}
        <article className="pb-card bg-linear-to-br from-[#ff7d6b] to-[#ffb199] text-white" style={{ "--i": 3, minHeight: "min(48svh, 380px)" } as React.CSSProperties}>
          <div className="relative md:col-span-2 md:text-center">
            <h2 className="text-[clamp(2.4rem,6vw,5rem)] font-extrabold leading-[1] tracking-[-.05em]">Prêt à commencer ?</h2>
            <Link href="/#formations" className="mt-8 inline-flex items-center gap-4 rounded-full bg-white py-3 pl-7 pr-3 text-[15px] font-bold text-[#0c2a45] shadow-xl transition hover:scale-105">
              Découvrir les formations <span aria-hidden="true" className="flex h-9 w-9 items-center justify-center rounded-full bg-brand-500 text-lg text-white">↓</span>
            </Link>
          </div>
        </article>
      </section>
    </>
  );
}
