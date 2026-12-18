import Link from "next/link";
import { ProposalBar } from "@/components/proposals/ProposalBar";
import { QrMini } from "@/components/proposals/QrMini";

// Proposition D — « Le film » : une vidéo motion design de 24 s en boucle, entièrement animée
// en CSS (aucun fichier vidéo), version claire. Survol = pause.

const Cap = ({ n, title, text }: { n: string; title: string; text: string }) => (
  <div>
    <p className="inline-flex rounded-full bg-[#ffd23f] px-3 py-1 font-mono text-[10px] font-bold tracking-[.25em] text-[#0c2a45] sm:text-xs">{n} / 04</p>
    <h3 className="mt-3 text-[clamp(1.4rem,3.8vw,3rem)] font-extrabold leading-[1.02] tracking-[-.045em] text-[#0c2a45]">{title}</h3>
    <p className="mt-2 hidden max-w-xs text-sm leading-6 text-slate-600 sm:block">{text}</p>
  </div>
);

const Star = () => <svg viewBox="0 0 24 24" className="h-3 w-3 fill-[#ffc93c]" aria-hidden="true"><path d="M12 2l2.9 6.6 7.1.6-5.4 4.7 1.6 7-6.2-3.7-6.2 3.7 1.6-7L2 9.2l7.1-.6z" /></svg>;

const ROWS = [
  { from: "88px", w: 1, tone: "from-brand-400 to-brand-600", rank: 1 },
  { from: "-44px", w: .86, tone: "from-[#ffc93c] to-[#ffb300]", rank: 2 },
  { from: "-44px", w: .68, tone: "from-[#7ee0c3] to-[#34c9a1]", rank: 3 },
  { from: "0px", w: .44, tone: "from-[#ff9d8f] to-[#ff6b5a]", rank: 4 },
];

export default function PropositionD() {
  return (
    <>
      <ProposalBar current="d" />

      <section className="px-5 pb-10 pt-16 sm:px-8 sm:pt-24">
        <div className="mx-auto max-w-5xl text-center">
          <p className="inline-flex items-center gap-2 rounded-full bg-brand-100 px-3.5 py-1.5 font-mono text-[11px] font-semibold uppercase tracking-[.2em] text-brand-700"><span className="h-1.5 w-1.5 rounded-full bg-brand-500" />Proposition D</p>
          <h1 className="mx-auto mt-6 max-w-3xl text-[clamp(2.4rem,6vw,5rem)] font-extrabold leading-[.98] tracking-[-.055em]">
            Comprendre en <span className="text-brand-500">24 secondes.</span>
          </h1>
          <p className="mx-auto mt-5 max-w-xl text-slate-600">Un film qui tourne en boucle dans la page : on scanne, on note, on joue, on télécharge. Survolez-le pour le mettre en pause.</p>
        </div>
      </section>

      <section className="px-4 pb-8 sm:px-8">
        <div className="mx-auto max-w-5xl">
          <div className="pd-frame" role="img" aria-label="Film explicatif : scanner le QR code, donner son avis, jouer au quiz en direct, recevoir son attestation.">
            {/* Scène 1 — scanner */}
            <div className="pd-scene" style={{ "--i": 0 } as React.CSSProperties}>
              <Cap n="01" title="Scannez le QR code" text="Un QR code, un lien : l'évaluation s'ouvre directement sur votre téléphone." />
              <div className="pd-phone">
                <div className="flex h-full flex-col items-center justify-center gap-3 rounded-2xl bg-white p-3 ring-1 ring-slate-100"><QrMini value="Box.academy - demonstration" size={120} /></div>
                <div className="pd-scan" />
                <div className="pd-ok absolute inset-x-3 bottom-4 rounded-full bg-emerald-500 py-1.5 text-center text-[11px] font-bold text-white">✓ Code reconnu</div>
              </div>
            </div>

            {/* Scène 2 — avis */}
            <div className="pd-scene" style={{ "--i": 1 } as React.CSSProperties}>
              <Cap n="02" title="Donnez votre avis" text="8 critères à noter du bout du doigt. 100 % anonyme." />
              <div className="pd-phone">
                <p className="font-mono text-[9px] font-bold uppercase tracking-widest text-brand-600">Évaluation</p>
                <div className="mt-3 space-y-3.5">
                  {[0, 1, 2, 3].map((r) => (
                    <div key={r}>
                      <span className="block h-1.5 rounded-full bg-slate-200" style={{ width: `${50 + ((r * 17) % 34)}%` }} />
                      <div className="mt-1.5 flex gap-1">{[0, 1, 2, 3, 4].map((c) => <span key={c} className="pd-pop inline-block" style={{ "--k": r * 1.5 + c * 0.5 } as React.CSSProperties}><Star /></span>)}</div>
                    </div>
                  ))}
                </div>
                <div className="absolute inset-x-3 bottom-3 rounded-xl bg-brand-500 py-1.5 text-center text-[11px] font-bold text-white">Envoyer</div>
              </div>
            </div>

            {/* Scène 3 — quiz */}
            <div className="pd-scene" style={{ "--i": 2 } as React.CSSProperties}>
              <Cap n="03" title="Jouez en direct" text="Le classement s'affiche sur grand écran et bouge à chaque réponse." />
              <div className="w-full max-w-[22rem] justify-self-end rounded-2xl bg-white p-4 shadow-[0_26px_60px_-18px_rgba(18,131,200,.5)] ring-1 ring-slate-100">
                <div className="mb-3 flex items-center justify-between">
                  <span className="inline-flex items-center gap-2 rounded-full bg-rose-50 px-2.5 py-1 font-mono text-[9px] font-bold uppercase tracking-widest text-rose-600"><span className="h-1.5 w-1.5 rounded-full bg-rose-500" />Direct</span>
                  <span className="font-mono text-[9px] uppercase tracking-widest text-slate-400">Classement</span>
                </div>
                {ROWS.map((r, k) => (
                  <div key={r.rank} className="pd-rise flex h-11 items-center gap-3" style={{ "--from": r.from } as React.CSSProperties}>
                    <span className="flex h-6 w-6 items-center justify-center rounded-full bg-slate-100 font-mono text-[11px] font-bold">{r.rank}</span>
                    <span className="h-3 flex-1 overflow-hidden rounded-full bg-slate-100"><span className={`pd-fill block h-full origin-left rounded-full bg-linear-to-r ${r.tone}`} style={{ "--w": r.w, "--k": k } as React.CSSProperties} /></span>
                  </div>
                ))}
              </div>
            </div>

            {/* Scène 4 — attestation */}
            <div className="pd-scene pd-last" style={{ "--i": 3 } as React.CSSProperties}>
              <Cap n="04" title="Recevez votre attestation" text="Votre nom est inscrit automatiquement. Téléchargement sécurisé." />
              <div className="w-full max-w-[22rem] justify-self-end">
                <div className="relative overflow-hidden rounded-xl bg-white p-5 text-[#0c2a45] shadow-[0_30px_70px_-20px_rgba(18,131,200,.55)] ring-1 ring-slate-100">
                  <p className="text-center font-mono text-[8px] font-bold uppercase tracking-[.3em] text-brand-600">Box.academy</p>
                  <p className="mt-2 text-center text-sm font-extrabold text-brand-600">ATTESTATION DE FORMATION</p>
                  <div className="mt-4 space-y-2.5">
                    {["90%", "70%", "80%"].map((w, k) => <span key={k} className="pd-write mx-auto block h-1.5 rounded-full bg-slate-200" style={{ width: w, "--k": k } as React.CSSProperties} />)}
                  </div>
                  <div className="pd-seal absolute bottom-3 right-3 flex h-10 w-10 items-center justify-center rounded-full bg-linear-to-br from-[#ffd23f] to-[#ff9f1c] ring-2 ring-white">
                    <svg viewBox="0 0 24 24" className="h-5 w-5 text-white" fill="none" stroke="currentColor" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5" /></svg>
                  </div>
                  <div className="h-8" />
                </div>
                <div className="pd-press mt-3 rounded-full bg-brand-500 py-2.5 text-center text-sm font-bold text-white">Télécharger mon attestation</div>
              </div>
            </div>

            {/* Barre de progression + étapes */}
            <div className="absolute inset-x-0 bottom-0 px-[7%] pb-[2.5%]" aria-hidden="true">
              <div className="flex gap-2">{[0, 1, 2, 3].map((i) => <span key={i} className="pd-tick h-1 flex-1 rounded-full bg-brand-500" style={{ "--i": i } as React.CSSProperties} />)}</div>
              <div className="pd-progress mt-2"><span /></div>
            </div>
          </div>

          <p className="mt-5 text-center text-sm text-slate-500">Ce film est généré par le code, sans fichier vidéo : il reste net sur tous les écrans et ne pèse rien. Il peut aussi être remplacé par une vraie vidéo de vos formations.</p>
        </div>
      </section>

      <section className="px-5 py-16 text-center sm:px-8">
        <Link href="/#formations" className="inline-flex items-center gap-4 rounded-full bg-brand-500 py-3 pl-7 pr-3 text-[15px] font-semibold text-white shadow-[0_14px_40px_-10px_rgba(28,156,229,.8)] transition hover:bg-brand-600">
          Découvrir les formations <span aria-hidden="true" className="flex h-9 w-9 items-center justify-center rounded-full bg-white/25 text-lg">↓</span>
        </Link>
      </section>
    </>
  );
}
