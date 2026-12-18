"use client";

import { useEffect, useRef } from "react";

// Conteneur « scène épinglée » : sa hauteur (en vh) fixe la durée du défilement.
// Il publie la progression 0 → 1 dans la variable CSS --p, et l'activation de chaque
// étape (0 → 1, avec un plateau) dans --a0, --a1… Le CSS fait le reste, sans re-rendu React.
export function ScrollStage({
  heightVh = 400,
  steps = 3,
  className = "",
  children,
}: {
  heightVh?: number;
  steps?: number;
  className?: string;
  children: React.ReactNode;
}) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    let raf = 0;
    const update = () => {
      const rect = el.getBoundingClientRect();
      const total = rect.height - window.innerHeight;
      const p = total > 0 ? Math.min(1, Math.max(0, -rect.top / total)) : 0;
      el.style.setProperty("--p", p.toFixed(4));
      // --q : progression « à paliers » (glisse entre deux étapes, puis marque une pause sur chacune).
      if (steps > 1) {
        const seg = Math.min(steps - 2, Math.floor(p * (steps - 1)));
        const t = p * (steps - 1) - seg;
        const k = Math.min(1, Math.max(0, (t - 0.22) / 0.56));
        el.style.setProperty("--q", ((seg + k * k * (3 - 2 * k)) / (steps - 1)).toFixed(4));
      }
      for (let i = 0; i < steps; i++) {
        const center = steps > 1 ? i / (steps - 1) : 0;
        const a = Math.min(1, Math.max(0, 1.6 - Math.abs(p - center) * (steps - 1) * 3.2));
        el.style.setProperty(`--a${i}`, a.toFixed(3));
      }
    };
    const onScroll = () => { cancelAnimationFrame(raf); raf = requestAnimationFrame(update); };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => { cancelAnimationFrame(raf); window.removeEventListener("scroll", onScroll); window.removeEventListener("resize", onScroll); };
  }, [steps]);

  return (
    <div
      ref={ref}
      data-stage=""
      className={className}
      style={{ height: `${heightVh}vh`, ["--p" as string]: 0, ["--q" as string]: 0, ["--a0" as string]: 1 }}
    >
      {children}
    </div>
  );
}
