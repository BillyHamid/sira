"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { primary, secondary } from "@/components/PublicPage";

type Action = { label: string; href: string };
export type Audience = { tab: string; title: string; text: string; photo: string; alt: string; position: string; main: Action; other: Action };

// Grand cube de photos : chaque choix le fait pivoter vers sa face. Simple CSS 3D, aucun canvas.
export function AudienceCube({ audiences }: { audiences: Audience[] }) {
  const [current, setCurrent] = useState(0);
  return (
    <div className="mt-7">
      <div role="group" aria-label="Vous êtes ici pour" className="relative z-10 grid grid-cols-3 gap-2 sm:gap-3">
        {audiences.map((a, i) => (
          <button key={a.tab} type="button" aria-pressed={i === current} onClick={() => setCurrent(i)} className={`cursor-pointer rounded-2xl px-3 py-3.5 text-sm font-bold leading-tight transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-600 sm:px-6 sm:py-4 sm:text-left sm:text-lg ${i === current ? "bg-brand-600 text-white" : "bg-brand-50 text-brand-900 hover:bg-brand-100"}`}>{a.tab}</button>
        ))}
      </div>
      <div className="cube-view mt-3">
        <div className="cube-turn" style={{ "--i": current } as React.CSSProperties}>
          {audiences.map((a, i) => (
            <article key={a.tab} inert={i !== current} className="cube-face overflow-hidden rounded-[2rem] bg-brand-100" style={{ "--k": i } as React.CSSProperties}>
              <Image src={a.photo} alt={a.alt} fill preload={i === 0} loading={i ? "eager" : undefined} sizes="(min-width: 1280px) 76rem, 100vw" className="object-cover" style={{ objectPosition: a.position }} />
              <div className="absolute inset-x-3 bottom-3 rounded-[1.5rem] bg-white p-6 sm:inset-x-auto sm:bottom-6 sm:left-6 sm:w-[27rem] sm:p-8">
                <h2 className="text-[1.7rem] font-extrabold leading-[1.05] tracking-[-.035em] text-balance sm:text-4xl">{a.title}</h2>
                <p className="mt-3 leading-7 text-[#0c2a45]/80 sm:text-lg">{a.text}</p>
                <div className="mt-5 flex flex-wrap gap-2.5 sm:mt-6"><Link href={a.main.href} className={primary}>{a.main.label}</Link><Link href={a.other.href} className={secondary}>{a.other.label}</Link></div>
              </div>
            </article>
          ))}
        </div>
      </div>
    </div>
  );
}
