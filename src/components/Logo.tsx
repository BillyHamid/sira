// Logo Box.academy : le vrai logo fourni par BOX AFRICA (cube en arêtes séparées + wordmark),
// détouré en deux versions : public/logo-box-academy.webp (fonds clairs) et
// public/logo-box-academy-light.webp (fonds sombres : noir → blanc, bleu éclairci).

type Tone = "dark" | "light";

// Le cube seul, redessiné en vectoriel d'après le logo : arêtes du dessus en bleu,
// les autres en noir (ou en blanc avec tone="light"), séparées par un petit vide à chaque sommet.
// Les 9 arêtes [x1, y1, x2, y2], repère du logo d'origine (centre du cube ≈ 238, 330).
export const ARETES_BLEUES: [number, number, number, number][] = [
  [211.2, 151.4, 88.8, 212.6],
  [264.8, 151.4, 387.2, 212.6],
  [88.8, 239.4, 211.2, 300.6],
  [387.2, 239.4, 264.8, 300.6],
];
export const ARETES_NOIRES: [number, number, number, number][] = [
  [62, 256, 62, 407],
  [414, 256, 414, 407],
  [238, 344, 238, 495],
  [88.8, 450.4, 211.2, 511.6],
  [387.2, 450.4, 264.8, 511.6],
];
const chemin = ([x1, y1, x2, y2]: [number, number, number, number]) => `M${x1} ${y1} ${x2} ${y2}`;
const BLEU = ARETES_BLEUES.map(chemin);
const NOIR = ARETES_NOIRES.map(chemin);

export function CubeIcon({
  className = "h-7 w-7",
  tone = "dark",
}: {
  className?: string;
  tone?: Tone;
}) {
  return (
    <svg viewBox="40 130 396 396" className={className} fill="none" strokeWidth="17" aria-hidden="true">
      <g stroke={tone === "light" ? "#45afec" : "#1a9cf0"}>{BLEU.map((d) => <path key={d} d={d} />)}</g>
      <g stroke={tone === "light" ? "#ffffff" : "#111111"}>{NOIR.map((d) => <path key={d} d={d} />)}</g>
    </svg>
  );
}

// Hauteur du logo complet selon la taille de texte demandée (ancienne API conservée).
const HAUTEUR: Record<string, string> = {
  "text-sm": "h-6",
  "text-base": "h-7",
  "text-lg": "h-8",
  "text-xl": "h-10",
};

export function Logo({
  className = "",
  textClassName = "text-lg",
  tone = "dark",
}: {
  className?: string;
  /** Ancienne option (icône et texte séparés) : sans effet, le logo est désormais une seule image. */
  iconClassName?: string;
  textClassName?: string;
  tone?: Tone;
}) {
  const hauteur = HAUTEUR[textClassName.split(/\s+/).find((c) => c in HAUTEUR) ?? "text-lg"];
  return (
    <span className={`inline-flex items-center ${className}`}>
      {/* eslint-disable-next-line @next/next/no-img-element -- petit logo fixe, déjà optimisé */}
      <img
        src={tone === "light" ? "/logo-box-academy-light.webp" : "/logo-box-academy.webp"}
        alt="Box.academy"
        width={783}
        height={160}
        className={`${hauteur} w-auto max-w-none`}
      />
    </span>
  );
}
