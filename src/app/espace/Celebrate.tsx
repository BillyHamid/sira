"use client";

import { useEffect, useRef } from "react";

const COLORS = ["#ffc93c", "#1c9ce5", "#7ee0c3", "#ff7d6b", "#ffffff"];

// Pluie de cubes quand le niveau ou le nombre de badges a augmenté depuis la dernière visite sur cet appareil.
export function Celebrate({ memberId, level, levelName, badges }: { memberId: string; level: number; levelName: string; badges: number }) {
  const box = useRef<HTMLDivElement>(null), message = useRef<HTMLParagraphElement>(null);
  useEffect(() => {
    const key = `box-parcours-${memberId}`;
    let seen: number[] = [];
    try {
      seen = (localStorage.getItem(key) ?? "").split(",").filter(Boolean).map(Number);
      localStorage.setItem(key, `${level},${badges}`);
    } catch { return; } // stockage bloqué : pas de fête à chaque page
    const first = seen.length !== 2;
    if (!first && level <= seen[0] && badges <= seen[1]) return;
    if (message.current) message.current.textContent = first ? `Vous êtes au niveau ${levelName}.` : level > seen[0] ? `Bravo, vous passez au niveau ${levelName} !` : "Bravo, vous gagnez un nouveau badge !";
    const toast = message.current?.animate([{ opacity: 0, transform: "translate(-50%, -20px)" }, { opacity: 1, transform: "translate(-50%, 0)", offset: .1 }, { opacity: 1, transform: "translate(-50%, 0)", offset: .9 }, { opacity: 0, transform: "translate(-50%, -20px)" }], { duration: 4500 });
    const host = box.current;
    if (!host || matchMedia("(prefers-reduced-motion: reduce)").matches) return () => toast?.cancel();
    for (let i = 0; i < 44; i++) {
      const cube = document.createElement("span");
      const size = 8 + Math.random() * 12;
      cube.style.cssText = `position:absolute;top:0;left:${Math.random() * 100}%;width:${size}px;height:${size}px;border-radius:3px;background:${COLORS[i % COLORS.length]};box-shadow:0 0 0 1px rgba(12,42,69,.12)`;
      host.append(cube);
      cube.animate(
        [{ transform: "translateY(-30px) rotate(0)" }, { transform: `translate(${Math.random() * 160 - 80}px, ${innerHeight + 30}px) rotate(${360 + Math.random() * 540}deg)` }],
        { duration: 1800 + Math.random() * 1400, delay: Math.random() * 500, easing: "cubic-bezier(.3,.1,.7,1)", fill: "both" },
      ).onfinish = () => cube.remove();
    }
    return () => { toast?.cancel(); host.replaceChildren(); };
  }, [memberId, level, levelName, badges]);

  return (
    <div className="pointer-events-none fixed inset-0 z-50 overflow-hidden">
      <div ref={box} aria-hidden="true" />
      <p ref={message} role="status" className="absolute left-1/2 top-6 w-max max-w-[90vw] -translate-x-1/2 rounded-full bg-[#0c2a45] px-5 py-3 text-sm font-bold text-white opacity-0 shadow-xl" />
    </div>
  );
}
