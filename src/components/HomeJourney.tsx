// Section sous le hero : le parcours du participant en trois gestes. Fond bleu nuit
// dans la continuité du hero, cartes en verre, une mini-animation par étape.
// Pur CSS : les cartes se révèlent au défilement (si le navigateur le permet).

const STEPS = [
  { n: "01", title: "Donnez votre avis", text: "8 critères à noter, un commentaire libre. En quelques minutes, 100 % anonyme.", visual: "rating" },
  { n: "02", title: "Jouez le quiz en direct", text: "Testez vos acquis avec tout le groupe et suivez le classement en temps réel.", visual: "quiz" },
  { n: "03", title: "Recevez votre attestation", text: "Votre nom est inscrit automatiquement. Aperçu puis téléchargement sécurisé.", visual: "certificate" },
] as const;

const RATING_ROWS = [
  { label: "w-20", w: .9, d: 0 }, { label: "w-24", w: .75, d: .25 }, { label: "w-16", w: 1, d: .5 }, { label: "w-20", w: .6, d: .75 },
];
const QUIZ_ROWS = [
  { w: 1, d: 0, tone: "from-brand-300 to-brand-500" }, { w: .82, d: .3, tone: "from-brand-400 to-brand-600" },
  { w: .64, d: .6, tone: "from-brand-500 to-brand-700" }, { w: .4, d: .9, tone: "from-slate-400 to-slate-600" },
];

function Visual({ kind }: { kind: (typeof STEPS)[number]["visual"] }) {
  if (kind === "rating") {
    return <div className="space-y-3.5">
      {RATING_ROWS.map((r, i) => <div key={i} className="flex items-center gap-3">
        <span className={`h-1.5 shrink-0 rounded-full bg-white/25 ${r.label}`} />
        <span className="h-2 flex-1 overflow-hidden rounded-full bg-white/10">
          <span className="jv-fill block h-full origin-left rounded-full bg-linear-to-r from-brand-300 to-brand-500" style={{ "--w": r.w, "--d": `${r.d}s` } as React.CSSProperties} />
        </span>
      </div>)}
    </div>;
  }
  if (kind === "quiz") {
    return <div>
      <div className="mb-4 flex items-center justify-between">
        <span className="inline-flex items-center gap-2 rounded-full bg-white/10 px-2.5 py-1 font-mono text-[10px] uppercase tracking-widest text-white/80">
          <span className="relative flex h-2 w-2"><span className="hero-ping absolute inline-flex h-full w-full rounded-full bg-rose-400/70" /><span className="relative inline-flex h-2 w-2 rounded-full bg-rose-400" /></span>
          Direct
        </span>
        <span className="font-mono text-[10px] uppercase tracking-widest text-white/40">Classement</span>
      </div>
      <div className="space-y-2.5">
        {QUIZ_ROWS.map((r, i) => <div key={i} className="flex items-center gap-3">
          <span className="w-4 font-mono text-[10px] text-white/50">{i + 1}</span>
          <span className="h-3 flex-1 overflow-hidden rounded-full bg-white/10">
            <span className={`jv-fill block h-full origin-left rounded-full bg-linear-to-r ${r.tone}`} style={{ "--w": r.w, "--d": `${r.d}s` } as React.CSSProperties} />
          </span>
        </div>)}
      </div>
    </div>;
  }
  return <div className="relative overflow-hidden rounded-xl border border-white/15 bg-white/[.06] p-4">
    <div className="anim-cert-shine absolute inset-y-0 -left-1/2 w-1/3 -skew-x-12 bg-linear-to-r from-transparent via-white/20 to-transparent" />
    <div className="flex items-center gap-1.5"><span className="h-2 w-2 rounded-full bg-brand-300" /><span className="h-1.5 w-14 rounded-full bg-white/45" /></div>
    <div className="mt-3 space-y-2">
      {[["70%", .3, "bg-brand-200/70"], ["92%", .8, "bg-white/45"], ["80%", 1.3, "bg-white/45"], ["55%", 1.8, "bg-white/45"]].map(([w, d, tone]) =>
        <span key={String(d)} className={`anim-cert-line block h-1.5 rounded-full ${tone}`} style={{ width: w as string, "--delay": `${d}s` } as React.CSSProperties} />)}
    </div>
    <div className="anim-cert-seal absolute bottom-3 right-3 flex h-10 w-10 items-center justify-center rounded-full bg-linear-to-br from-brand-300 to-brand-600 shadow-lg shadow-brand-900/50 ring-2 ring-white/60">
      <svg viewBox="0 0 24 24" className="h-5 w-5 text-white" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5" /></svg>
    </div>
    <div className="mt-5 h-px w-20 bg-white/30" />
  </div>;
}

export function HomeJourney() {
  return <section aria-labelledby="parcours-titre" className="relative isolate overflow-clip bg-[#06101c] text-white">
    <div aria-hidden="true" className="bg-grid absolute inset-0 -z-10 opacity-40 [mask-image:linear-gradient(to_bottom,black,transparent_85%)]" />
    <div aria-hidden="true" className="anim-blob-a absolute -left-32 top-10 -z-10 h-96 w-96 rounded-full bg-brand-500/20 blur-3xl" />
    <div aria-hidden="true" className="anim-blob-b absolute -right-24 bottom-0 -z-10 h-96 w-96 rounded-full bg-brand-400/15 blur-3xl" />

    <div className="mx-auto max-w-6xl px-5 pb-28 pt-10 sm:px-8 sm:pt-16">
      <div className="jv-reveal max-w-2xl">
        <p className="flex items-center gap-3 font-mono text-[11px] uppercase tracking-[.25em] text-brand-200"><span aria-hidden="true" className="h-px w-10 bg-brand-300" />Votre parcours</p>
        <h2 id="parcours-titre" className="mt-5 text-[clamp(2rem,4.6vw,3.6rem)] font-semibold leading-[1.05] tracking-[-.04em]">
          Trois gestes pour une IT Masterclass <span className="bg-linear-to-r from-brand-200 to-brand-500 bg-clip-text text-transparent">qui compte.</span>
        </h2>
      </div>

      <ol className="mt-14 grid gap-6 md:grid-cols-3">
        {STEPS.map((s, i) => <li key={s.n} className="jv-reveal group relative flex flex-col rounded-3xl border border-white/10 bg-white/[.04] p-6 backdrop-blur-sm transition duration-500 hover:-translate-y-1.5 hover:border-brand-300/50 hover:bg-white/[.07] hover:shadow-[0_24px_70px_-24px_rgba(28,156,229,.55)]" style={{ "--i": i } as React.CSSProperties}>
          <div className="flex items-center justify-between">
            <span className="font-mono text-xs tracking-widest text-brand-300">{s.n}</span>
            <span aria-hidden="true" className="h-px flex-1 translate-x-3 bg-linear-to-r from-white/20 to-transparent" />
          </div>
          <div className="mt-6 flex h-48 flex-col justify-center overflow-hidden rounded-2xl bg-[#081827]/70 p-4 ring-1 ring-inset ring-white/10"><Visual kind={s.visual} /></div>
          <h3 className="mt-7 text-xl font-semibold tracking-tight">{s.title}</h3>
          <p className="mt-2 text-sm leading-6 text-slate-400">{s.text}</p>
        </li>)}
      </ol>
    </div>
    <div aria-hidden="true" className="absolute inset-x-0 bottom-0 h-28 bg-linear-to-b from-transparent to-slate-50" />
  </section>;
}
