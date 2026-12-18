import Link from "next/link";
import { ProposalBar } from "@/components/proposals/ProposalBar";

// Page d'accueil des propositions : la série 4 (H, I, J, photos des locaux) d'abord, puis les séries 3 et 2.
const IDEAS = [
  { id: "m", title: "Le portail formation", tag: "Organisé comme ORSYS", bg: "from-[#cfeafc] to-brand-50", ink: "text-[#0c2a45]", sub: "text-[#0c2a45]/80", text: "La même organisation que le site d'ORSYS : barre du haut, menus, recherche sur photo, chiffres, besoins, carte des villes.", chips: ["Pour l'accueil", "Recherche", "Complet"] },
  { id: "l", title: "L'accueil pro", tag: "Cube de photos", bg: "from-brand-500 to-brand-300", ink: "text-[#0c2a45]", sub: "text-[#0c2a45]/90", text: "On dit qui on est, et un grand cube de photos pivote vers la bonne entrée : se former, former une équipe ou retrouver son attestation.", chips: ["Pour l'accueil", "Trois entrées", "Léger"] },
  { id: "k", title: "La certification pro", tag: "Sobre, sans 3D", bg: "from-[#cfeafc] to-[#e9f5fd]", ink: "text-[#0c2a45]", sub: "text-[#0c2a45]/80", text: "L'accueil d'un vrai centre de certification : on cherche, on voit l'équipe, on trouve sa certification par thème et on appelle.", chips: ["Recherche immédiate", "Votre équipe", "Onglet Certification"] },
  { id: "j", title: "Entrez dans la photo", tag: "Vos photos en relief", bg: "from-[#ffd23f] to-[#ffe99a]", ink: "text-[#0c2a45]", sub: "text-[#0c2a45]/80", text: "On passe par-dessus le comptoir, on entre dans le logo, on survole la grande table, on traverse l'écran puis la fenêtre du café. Une seule visite, sans coupure.", chips: ["Photos des locaux", "Sans coupure", "Série 4"] },
  { id: "h", title: "Le cube des lieux", tag: "3D + vos photos", bg: "from-brand-500 to-brand-300", ink: "text-white", sub: "text-white", text: "Les petits cubes s'assemblent, puis pivotent étage par étage comme un Rubik's Cube : chaque tour recompose une nouvelle pièce.", chips: ["Photos des locaux", "Se tourne à la main", "Série 4"] },
  { id: "i", title: "On allume", tag: "Lumière + vos photos", bg: "from-[#ff7d6b] to-[#ffb199]", ink: "text-[#0c2a45]", sub: "text-[#0c2a45]/85", text: "Un vrai interrupteur : les rubans LED s'allument un par un, le logo lettre par lettre, puis la lumière gagne toutes les pièces.", chips: ["Photos des locaux", "Interrupteur", "Série 4"] },
  { id: "e", title: "La matière vivante", tag: "3D + GSAP", bg: "from-brand-500 to-brand-300", ink: "text-white", sub: "text-white", text: "3 600 cubes forment le mot BOX, puis une étoile, un trophée, un chapeau de diplômé et une mer. Ils fuient la souris et explosent au clic.", chips: ["Explose au clic", "5 sculptures", "Série 3"] },
  { id: "f", title: "La traversée", tag: "Cinéma + GSAP", bg: "from-[#ffd23f] to-[#ffe99a]", ink: "text-[#0c2a45]", sub: "text-[#0c2a45]/80", text: "On plonge à travers les lettres BOX pour entrer dans une photo plein écran. L'image est un mur de cubes qui pivote et change de monde.", chips: ["Photo plein écran", "Plongée", "Série 3"] },
  { id: "g", title: "La petite planète", tag: "Monde 3D + GSAP", bg: "from-[#7ee0c3] to-[#c9f5e8]", ink: "text-[#0c2a45]", sub: "text-[#0c2a45]/80", text: "Trois apprenants font le tour d'une planète miniature : évaluation, quiz, attestation. À la fin, ils s'envolent en montgolfière.", chips: ["Personnages", "Ils sautent au clic", "Série 3"] },
  { id: "a", title: "Ciel de cubes", tag: "3D + défilement", bg: "from-brand-500 to-brand-300", ink: "text-white", sub: "text-white/85", text: "Une volée de cubes laqués flotte dans le ciel, suit votre souris, puis s'assemble en un grand cube pendant que vous défilez.", chips: ["Vrai rendu 3D", "Réagit à la souris", "Signature de marque"] },
  { id: "b", title: "Cartes empilées", tag: "Couleurs vives", bg: "from-[#ffd23f] to-[#ffe99a]", ink: "text-[#0c2a45]", sub: "text-[#0c2a45]/75", text: "Un bandeau de mots géants défile, puis de grandes cartes azur, jaune, menthe et corail s'empilent, chacune avec une mini-animation.", chips: ["Très coloré", "Typographie géante", "Cartes qui s'empilent"] },
  { id: "c", title: "Le téléphone", tag: "Défilement épinglé", bg: "from-[#7ee0c3] to-[#c9f5e8]", ink: "text-[#0c2a45]", sub: "text-[#0c2a45]/75", text: "Un téléphone clair reste au centre et change d'écran. Un mot géant s'efface derrière (AVIS, QUIZ, DIPLÔME), des pastilles flottent autour.", chips: ["Storytelling", "Parallaxe", "Concret"] },
  { id: "d", title: "Le film", tag: "Vidéo en boucle", bg: "from-[#ff7d6b] to-[#ffb199]", ink: "text-white", sub: "text-white/90", text: "Une vidéo motion design de 24 s : on scanne le QR code, on note, on joue, on télécharge. Générée par le code, sans fichier vidéo.", chips: ["Vidéo", "Pause au survol", "Zéro fichier"] },
];

export default function Propositions() {
  return (
    <>
      <ProposalBar />
      <main className="mx-auto w-full max-w-6xl flex-1 px-5 py-14 sm:px-8 sm:py-20">
        <p className="inline-flex items-center gap-2 rounded-full bg-brand-100 px-3.5 py-1.5 font-mono text-[11px] font-semibold uppercase tracking-[.2em] text-brand-700"><span className="h-1.5 w-1.5 rounded-full bg-brand-500" />Séries 2 à 5 · univers clair</p>
        <h1 className="mt-6 max-w-3xl text-[clamp(2.6rem,6.5vw,5.4rem)] font-extrabold leading-[.97] tracking-[-.055em]">
          Treize idées, <span className="text-brand-500">toutes lumineuses.</span>
        </h1>
        <p className="mt-5 max-w-xl text-slate-600">L et M sont pensées pour l’accueil, K pour l’onglet Certification.</p>

        <ul className="mt-12 grid gap-5 md:grid-cols-2">
          {IDEAS.map((i) => (
            <li key={i.id} className={i.id === "m" ? "md:col-span-2" : ""}>
              <Link href={`/propositions/${i.id}`} className={`group flex h-full flex-col overflow-hidden rounded-[2rem] bg-linear-to-br ${i.bg} p-7 shadow-[0_24px_60px_-28px_rgba(12,42,69,.45)] transition duration-500 hover:-translate-y-1.5 hover:shadow-[0_34px_80px_-28px_rgba(12,42,69,.55)] ${i.ink}`}>
                <div className="flex items-center justify-between">
                  <span className="font-mono text-xs font-bold tracking-widest opacity-80">PROPOSITION {i.id.toUpperCase()}</span>
                  <span className="rounded-full bg-white/30 px-3 py-1 text-[11px] font-semibold backdrop-blur">{i.tag}</span>
                </div>
                <h2 className="mt-10 text-4xl font-extrabold tracking-[-.045em]">{i.title}</h2>
                <p className={`mt-3 text-[15px] leading-7 ${i.sub}`}>{i.text}</p>
                <div className="mt-6 flex flex-wrap gap-2">{i.chips.map((c) => <span key={c} className="rounded-full bg-white/30 px-3 py-1 text-xs font-semibold backdrop-blur">{c}</span>)}</div>
                <span className="mt-8 flex items-center gap-3 text-sm font-bold transition group-hover:gap-5">Ouvrir la proposition <span aria-hidden="true">→</span></span>
              </Link>
            </li>
          ))}
        </ul>
      </main>
    </>
  );
}
