import Link from "next/link";
import { Logo } from "../Logo";

const ITEMS = [
  { id: "m", label: "M · Portail formation" },
  { id: "l", label: "L · Accueil pro" },
  { id: "k", label: "K · Certification pro" },
  { id: "h", label: "H · Cube des lieux" },
  { id: "i", label: "I · On allume" },
  { id: "j", label: "J · Dans la photo" },
  { id: "e", label: "E · Matière vivante" },
  { id: "f", label: "F · La traversée" },
  { id: "g", label: "G · Petite planète" },
  { id: "a", label: "A · Cubes" },
  { id: "b", label: "B · Cartes" },
  { id: "c", label: "C · Téléphone" },
  { id: "d", label: "D · Film" },
];

// Barre de navigation entre les propositions (pages de comparaison, supprimables).
export function ProposalBar({ current }: { current?: string }) {
  return (
    <header className="sticky top-0 z-40 border-b border-brand-100 bg-white/80 backdrop-blur-md">
      <div className="mx-auto flex max-w-[1500px] items-center gap-x-5 px-5 py-2.5 sm:px-8">
        <Link href="/propositions" aria-label="Retour aux propositions"><Logo iconClassName="h-6 w-6" textClassName="text-sm" /></Link>
        <nav aria-label="Propositions" className="flex min-w-0 flex-1 gap-1.5 overflow-x-auto text-xs [scrollbar-width:none]">
          {ITEMS.map((item) => (
            <Link
              key={item.id}
              href={`/propositions/${item.id}`}
              aria-current={current === item.id ? "page" : undefined}
              className={`shrink-0 whitespace-nowrap rounded-full border px-3 py-1.5 font-semibold transition ${
                current === item.id
                  ? "border-brand-500 bg-brand-500 text-white shadow-md shadow-brand-500/30"
                  : "border-slate-200 bg-white text-slate-600 hover:border-brand-300 hover:text-brand-700"
              }`}
            >
              {item.label}
            </Link>
          ))}
        </nav>
        <Link href="/" className="hidden shrink-0 text-xs font-semibold text-slate-600 sm:block transition hover:text-brand-700">Accueil ↗</Link>
      </div>
    </header>
  );
}
