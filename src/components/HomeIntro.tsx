"use client";

import { useEffect, useRef, useState } from "react";

// Loader d'ouverture : un cube se dessine pendant que la scène 3D se prépare, avec
// barre de progression + compteur. Quand la scène est prête, le rideau se lève
// (clip-path) et l'événement « box-scene-reveal » lance l'assemblage du cube 3D.

const EDGES: [number, number, number, number][] = [
  [6, 15, 24, 25], [42, 15, 24, 25], [6, 15, 6, 33], [24, 25, 24, 43],
  [42, 15, 42, 33], [6, 33, 24, 43], [42, 33, 24, 43],
];

// Une seule fois par visite : en revenant sur l'accueil depuis le menu, la page s'affiche tout de suite.
let alreadyShown = false;

export function HomeIntro() {
  const [skip] = useState(() => alreadyShown);
  const introRef = useRef<HTMLDivElement>(null);
  const barRef = useRef<HTMLSpanElement>(null);
  const pctRef = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    const intro = introRef.current;
    if (!intro) return;
    alreadyShown = true;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (reduced.matches) { intro.style.display = "none"; return; }
    let ended = false;
    let exitTimer: ReturnType<typeof setTimeout>;
    let hideTimer: ReturnType<typeof setTimeout>;
    let raf = 0;
    const animations: Animation[] = [];
    const mark = intro.querySelector(".home-intro-mark");
    if (mark) animations.push(mark.animate([{ opacity: 0, transform: "translateY(12px)" }, { opacity: 1, transform: "translateY(0)" }], { duration: 700, fill: "both", easing: "ease-out" }));
    const start = performance.now();

    // Progression : monte jusqu'à ~92 % pendant le chargement, puis file à 100 % à l'arrivée de la scène.
    let shown = 0;
    const tick = () => {
      const elapsed = (performance.now() - start) / 800;
      const target = ended ? 100 : 92 * (1 - Math.pow(1 - Math.min(elapsed, 1), 3));
      shown += (target - shown) * (ended ? .22 : .12);
      const value = Math.min(100, shown);
      if (barRef.current) barRef.current.style.transform = `scaleX(${value / 100})`;
      if (pctRef.current) pctRef.current.textContent = String(Math.round(value)).padStart(3, "0");
      if (!(ended && value > 99.6)) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);

    const reveal = () => {
      if (ended) return;
      ended = true;
      exitTimer = setTimeout(() => {
        intro.classList.add("home-intro-exit");
        const exit = intro.animate([{ clipPath: "inset(0 0 0 0)" }, { clipPath: "inset(0 0 100% 0)" }], { duration: 750, fill: "forwards", easing: "cubic-bezier(.76,0,.24,1)" });
        animations.push(exit);
        const hide = () => { intro.style.display = "none"; };
        exit.onfinish = hide;
        hideTimer = setTimeout(hide, 900);
        window.dispatchEvent(new Event("box-scene-reveal"));
      }, Math.max(200, 800 - (performance.now() - start)));
    };
    const observer = new MutationObserver(() => {
      if (document.querySelector('[data-scene="webgl"], [data-scene="fallback"]')) reveal();
    });
    observer.observe(document.body, { subtree: true, attributes: true, attributeFilter: ["data-scene"] });
    if (document.querySelector('[data-scene="webgl"], [data-scene="fallback"]')) reveal();
    const deadline = setTimeout(reveal, 2000);
    return () => { observer.disconnect(); cancelAnimationFrame(raf); clearTimeout(deadline); clearTimeout(exitTimer); clearTimeout(hideTimer); animations.forEach(animation => animation.cancel()); };
  }, []);

  if (skip) return null;
  return <div ref={introRef} aria-hidden="true" className="home-intro pointer-events-none fixed inset-0 z-50 flex items-center justify-center overflow-hidden bg-[linear-gradient(160deg,#e6f5ff,#bfe4fb_55%,#f1faff)] text-[#0c2a45]">
    <div className="intro-glow absolute inset-0" />
    <div className="home-intro-mark relative text-center">
      <svg viewBox="0 0 48 48" className="mx-auto h-24 w-24 overflow-visible" fill="none" strokeLinecap="round" strokeLinejoin="round">
        <polygon className="intro-face" points="6,15 24,5 42,15 24,25" fill="#ffffff" fillOpacity=".95" />
        <polygon className="intro-face" style={{ animationDelay: ".25s" }} points="6,15 24,25 24,43 6,33" fill="#1c9ce5" fillOpacity=".55" />
        <polygon className="intro-face" style={{ animationDelay: ".35s" }} points="42,15 24,25 24,43 42,33" fill="#1c9ce5" fillOpacity=".85" />
        <g stroke="#0c2a45" strokeWidth="1.5">
          {EDGES.map(([x1, y1, x2, y2], i) => <line key={i} x1={x1} y1={y1} x2={x2} y2={y2} pathLength={1} className="intro-edge" style={{ "--d": `${.1 + i * .08}s` } as React.CSSProperties} />)}
        </g>
        <g stroke="#1c9ce5" strokeWidth="1.8">
          <line x1="6" y1="15" x2="24" y2="5" pathLength={1} className="intro-edge" style={{ "--d": ".7s" } as React.CSSProperties} />
          <line x1="42" y1="15" x2="24" y2="5" pathLength={1} className="intro-edge" style={{ "--d": ".78s" } as React.CSSProperties} />
        </g>
      </svg>
      <p className="mt-6 text-3xl font-semibold tracking-tight">Box.academy</p>
      <p className="mt-3 font-mono text-[10px] uppercase tracking-[.35em] text-slate-600">Votre espace IT Masterclass</p>
      <div className="mx-auto mt-9 w-52">
        <div className="h-1 w-full overflow-hidden rounded-full bg-white"><span ref={barRef} className="block h-full w-full origin-left bg-brand-500" style={{ transform: "scaleX(0)" }} /></div>
        <p className="mt-3 flex justify-between font-mono text-[10px] uppercase tracking-widest text-slate-600"><span>Chargement</span><span><span ref={pctRef}>000</span> %</span></p>
      </div>
    </div>
  </div>;
}
