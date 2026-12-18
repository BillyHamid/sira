import Link from "next/link";
import { ProposalBar } from "@/components/proposals/ProposalBar";
import { ScrollStage } from "@/components/ScrollStage";

// Proposition C — « Le téléphone » : un téléphone clair reste épinglé et incline son écran au fil du
// défilement. Un mot géant change derrière (AVIS / QUIZ / DIPLÔME), des pastilles flottent autour.
// Univers clair, jaune soleil et azur.

const STEPS = [
  { tag: "01 / 03", word: "AVIS", title: <>Donnez votre <span className="text-brand-500">avis</span></>, text: "8 critères à noter du bout du doigt, un commentaire libre. 100 % anonyme." },
  { tag: "02 / 03", word: "QUIZ", title: <>Jouez <span className="text-brand-500">en direct</span></>, text: "Répondez en un tap et regardez le classement se réorganiser en temps réel." },
  { tag: "03 / 03", word: "DIPLÔME", title: <>Recevez votre <span className="text-brand-500">attestation</span></>, text: "Votre nom est inscrit automatiquement. Téléchargement sécurisé, en un geste." },
];

const at = (i: number) => `var(--a${i}, ${i === 0 ? 1 : 0})`;

const Star = ({ on }: { on?: boolean }) => <svg viewBox="0 0 24 24" className={`h-4 w-4 ${on ? "fill-[#ffc93c]" : "fill-slate-200"}`} aria-hidden="true"><path d="M12 2l2.9 6.6 7.1.6-5.4 4.7 1.6 7-6.2-3.7-6.2 3.7 1.6-7L2 9.2l7.1-.6z" /></svg>;

export default function PropositionC() {
  return (
    <>
      <ProposalBar current="c" />
      <ScrollStage heightVh={440} steps={3}>
        <div className="pc-sticky">
          {/* Mots géants */}
          {STEPS.map((s, i) => (
            <span key={s.word} aria-hidden="true" className="pc-word" style={{ opacity: at(i), transform: `translate(calc(-50% + (var(--p, 0) - ${i * 0.5}) * -34vw), -50%) scale(calc(.8 + ${at(i)} * .2))` }}>{s.word}</span>
          ))}

          <div className="relative mx-auto grid h-full max-w-6xl items-center gap-4 px-5 pt-20 sm:px-8 md:grid-cols-2 md:pt-0">
            {/* Textes */}
            <div className="relative h-36 md:h-80">
              {STEPS.map((s, i) => (
                <div key={s.tag} className="absolute inset-0 flex flex-col justify-center" style={{ opacity: at(i), transform: `translateY(calc((1 - ${at(i)}) * 30px))` }}>
                  <p className="inline-flex w-fit items-center gap-2 rounded-full bg-[#ffd23f] px-3.5 py-1.5 font-mono text-[11px] font-bold uppercase tracking-[.2em] text-[#0c2a45]">{s.tag}</p>
                  <h1 className="mt-4 text-[clamp(2rem,5.2vw,4.6rem)] font-extrabold leading-[1] tracking-[-.05em]">{s.title}</h1>
                  <p className="mt-3 max-w-md text-[16px] leading-7 text-slate-600">{s.text}</p>
                </div>
              ))}
            </div>

            {/* Téléphone */}
            <div className="relative flex items-center justify-center">
              <div className="pc-phone">
                <div className="pc-notch" />
                <div className="pc-screen">
                  {/* écran 0 : avis */}
                  <div className="absolute inset-0 p-5 pt-12" style={{ opacity: at(0), transform: `translateY(calc((1 - ${at(0)}) * 40px))` }}>
                    <p className="font-mono text-[9px] font-bold uppercase tracking-widest text-brand-600">Évaluation</p>
                    <div className="mt-4 space-y-4">
                      {[5, 4, 5, 3].map((n, r) => (
                        <div key={r}><span className="block h-2 rounded-full bg-slate-200" style={{ width: `${55 + r * 9}%` }} /><div className="mt-1.5 flex gap-1">{[0, 1, 2, 3, 4].map((k) => <Star key={k} on={k < n} />)}</div></div>
                      ))}
                    </div>
                    <div className="absolute inset-x-5 bottom-5 rounded-xl bg-brand-500 py-2.5 text-center text-xs font-bold text-white">Envoyer</div>
                  </div>
                  {/* écran 1 : quiz */}
                  <div className="absolute inset-0 p-5 pt-12" style={{ opacity: at(1), transform: `translateY(calc((1 - ${at(1)}) * 40px))` }}>
                    <p className="font-mono text-[9px] font-bold uppercase tracking-widest text-rose-500">● Direct · Question 3</p>
                    <p className="mt-3 text-[15px] font-extrabold leading-snug">Quel critère mesure l&apos;animation du formateur ?</p>
                    <div className="mt-4 space-y-2.5">
                      {["Le contenu", "L'animation", "Le lieu", "La durée"].map((a, k) => (
                        <div key={a} className={`rounded-xl border-2 px-3 py-2.5 text-xs font-bold ${k === 1 ? "border-brand-500 bg-brand-500 text-white shadow-lg shadow-brand-500/30" : "border-slate-200 bg-white"}`}>{a}</div>
                      ))}
                    </div>
                  </div>
                  {/* écran 2 : attestation */}
                  <div className="absolute inset-0 p-5 pt-12" style={{ opacity: at(2), transform: `translateY(calc((1 - ${at(2)}) * 40px))` }}>
                    <div className="relative rounded-2xl bg-white p-4 shadow-lg ring-1 ring-slate-100">
                      <p className="text-center font-mono text-[8px] font-bold uppercase tracking-[.3em] text-brand-600">Box.academy</p>
                      <p className="mt-2 text-center text-[13px] font-extrabold text-brand-600">ATTESTATION</p>
                      <p className="mx-auto mt-3 w-4/5 border-b-2 border-slate-200 pb-1 text-center text-sm font-bold">Awa Traoré</p>
                      <div className="mt-3 space-y-1.5">{["90%", "70%", "80%"].map((w, i) => <span key={i} className="mx-auto block h-1.5 rounded-full bg-slate-200" style={{ width: w }} />)}</div>
                      <div className="mt-3 flex justify-end"><span className="flex h-9 w-9 items-center justify-center rounded-full bg-linear-to-br from-[#ffd23f] to-[#ff9f1c] text-white ring-2 ring-white"><svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5" /></svg></span></div>
                    </div>
                    <div className="absolute inset-x-5 bottom-5 rounded-xl bg-brand-500 py-2.5 text-center text-xs font-bold text-white">⬇ Télécharger</div>
                  </div>
                </div>
              </div>

              {/* Pastilles flottantes (parallaxe au défilement) */}
              <div className="pc-chip left-[2%] top-[14%] text-brand-700" style={{ transform: "translateY(calc(var(--p, 0) * -90px)) rotate(-5deg)" }}>★★★★★</div>
              <div className="pc-chip right-[0%] top-[36%] bg-[#ffd23f]" style={{ transform: "translateY(calc(var(--p, 0) * -150px)) rotate(5deg)" }}>🏆 1er · 120 pts</div>
              <div className="pc-chip bottom-[14%] left-[0%] text-emerald-600" style={{ transform: "translateY(calc(var(--p, 0) * -60px)) rotate(4deg)" }}>✓ Attestation prête</div>
            </div>
          </div>
        </div>
      </ScrollStage>

      <section className="px-5 py-24 text-center sm:px-8">
        <h2 className="mx-auto max-w-2xl text-[clamp(1.9rem,4.4vw,3.4rem)] font-extrabold tracking-[-.04em]">Tout, depuis votre poche.</h2>
        <Link href="/#formations" className="mt-8 inline-flex items-center gap-4 rounded-full bg-brand-500 py-3 pl-7 pr-3 text-[15px] font-semibold text-white shadow-[0_14px_40px_-10px_rgba(28,156,229,.8)] transition hover:bg-brand-600">
          Découvrir les formations <span aria-hidden="true" className="flex h-9 w-9 items-center justify-center rounded-full bg-white/25 text-lg">↓</span>
        </Link>
      </section>
    </>
  );
}
