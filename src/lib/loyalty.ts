// Fidélisation des membres : points, niveaux, badges et formations conseillées.
// Fonctions pures, calculées à partir du parcours réel (testées dans tests/loyalty.test.ts).
import { FORMATIONS, type Formation as Catalogue } from "./boxa/formations";

export type Examen = "REUSSI" | "ECHEC" | null;
export type Suivi = { titre: string; year: number; success: number | null; note: number | null; examen?: Examen; certificationRef?: string | null; results: { percent: number; rank: number; players: number }[] };

// ---------- RÈGLES À AJUSTER ----------
export const POINTS = { formation: 100, reussite: 25, excellence: 50, certification: 300 };
export const SEUILS = { reussite: 60, excellence: 80 };
// `avantage` : ce que BOX offre à ce niveau. Vide = rien n'est promis au membre.
export const NIVEAUX: { nom: string; points: number; avantage: string }[] = [
  { nom: "Bronze", points: 0, avantage: "" },
  { nom: "Argent", points: 300, avantage: "" },
  { nom: "Or", points: 800, avantage: "" },
  { nom: "Platine", points: 2000, avantage: "" },
];
// --------------------------------------

type Gain = Pick<Suivi, "success" | "examen">;
export function pointsFormation({ success, examen }: Gain): number {
  const bonus = success === null || success < SEUILS.reussite ? 0 : success < SEUILS.excellence ? POINTS.reussite : POINTS.excellence;
  return POINTS.formation + bonus + (examen === "REUSSI" ? POINTS.certification : 0);
}

export function niveau(formations: Gain[]) {
  const points = formations.reduce((n, f) => n + pointsFormation(f), 0);
  const index = NIVEAUX.findLastIndex((n) => points >= n.points);
  const actuel = NIVEAUX[index], suivant = NIVEAUX[index + 1] ?? null;
  return {
    points, index, actuel, suivant,
    reste: suivant ? suivant.points - points : 0,
    progression: suivant ? ((points - actuel.points) / (suivant.points - actuel.points)) * 100 : 100,
  };
}

export function badges(formations: Suivi[]) {
  const quiz = formations.flatMap((f) => f.results);
  const best = Math.max(0, ...quiz.map((q) => q.percent));
  const note = Math.max(0, ...formations.map((f) => f.note ?? 0));
  const years = new Set(formations.map((f) => f.year)).size;
  const certifs = formations.filter((f) => f.examen === "REUSSI").length;
  const suivi = (n: number, but: number) => ({ obtenu: n >= but, etat: `${Math.min(n, but)} sur ${but}` });
  return [
    { id: "depart", nom: "Premier cube", regle: "Suivre une première IT Masterclass", ...suivi(formations.length, 1) },
    { id: "trio", nom: "Trio", regle: "Suivre trois IT Masterclass", ...suivi(formations.length, 3) },
    { id: "fidele", nom: "Fidélité", regle: "Se former sur trois années différentes", ...suivi(years, 3) },
    { id: "certifie", nom: "Certification", regle: "Réussir un examen de certification", ...suivi(certifs, 1) },
    { id: "expert", nom: "Triple certification", regle: "Réussir trois examens de certification", ...suivi(certifs, 3) },
    // Un podium n'a de sens qu'avec au moins quatre participants.
    { id: "podium", nom: "Podium", regle: "Finir dans les trois premiers d’un quiz", obtenu: quiz.some((q) => q.rank <= 3 && q.players > 3), etat: "À gagner" },
    { id: "parfait", nom: "Sans faute", regle: "Réussir un quiz à 100 %", obtenu: best >= 100, etat: best ? `Record : ${Math.floor(best)} %` : "À gagner" },
    { id: "mention", nom: "Mention", regle: "Recevoir une note BOX de 16 ou plus", obtenu: note >= 16, etat: note ? `Record : ${note}/20` : "À gagner" },
  ];
}

const plain = (s: string) => s.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();
const mots = (s: string) => new Set(plain(s).split(/[^a-z0-9]+/).filter(Boolean));
// Mots d'un intitulé de session (texte libre) qui la rattachent à un domaine du catalogue.
const DOMAINES: Record<string, string[]> = {
  "Microsoft": ["microsoft", "excel", "donnees", "data", "power", "bi", "bureautique", "word", "powerpoint", "office", "azure"],
  "Cyberdéfense": ["cyber", "cybersecurite", "cyberdefense", "securite", "27001", "fortigate", "fortinet", "reseau", "reseaux"],
  "IT Management": ["projet", "projets", "prince2", "pmp", "agile", "scrum", "togaf", "architecture", "gouvernance", "37000", "risques", "management"],
  "HCI et Systèmes": ["hci", "systemes", "systeme", "serveur", "serveurs", "linux", "windows", "virtualisation", "stockage"],
  "IA & Développement": ["ia", "intelligence", "42001", "developpement", "programmation", "python", "web", "devops"],
};

// Prochaines formations : d'abord la suite des domaines les mieux réussis, puis de la découverte.
export function conseils(formations: Suivi[], catalogue: Catalogue[] = FORMATIONS, max = 3) {
  const dejaSuivie = (c: Catalogue) => formations.some((f) => plain(f.titre).includes(plain(c.nom)) || plain(f.titre).includes(plain(c.ref)) || f.certificationRef === c.ref);
  const libres = catalogue.filter((c) => !dejaSuivie(c));
  const sources = [...formations].sort((a, b) => (b.success ?? 50) - (a.success ?? 50));
  // Un examen manqué passe en premier : la même formation, pour le repasser.
  const arepasser = formations.filter((f) => f.examen === "ECHEC" && !formations.some((g) => g.examen === "REUSSI" && g.certificationRef === f.certificationRef));
  const choix: { formation: Catalogue; raison: string }[] = [];
  const prise = (c: Catalogue) => choix.some((x) => x.formation.ref === c.ref);

  for (const f of arepasser) {
    const c = catalogue.find((x) => x.ref === f.certificationRef);
    if (c && !prise(c)) choix.push({ formation: c, raison: "Préparez-vous à repasser l’examen avec notre équipe." });
  }

  // Une seule proposition par domaine au premier tour, pour varier.
  const domaines = new Set<string>();
  for (const f of sources) {
    const titre = mots(f.titre);
    const domaine = Object.keys(DOMAINES).find((d) => DOMAINES[d].some((m) => titre.has(m)));
    if (!domaine || domaines.has(domaine)) continue;
    const proche = (c: Catalogue) => [...mots([c.nom, ...c.cles].join(" "))].filter((m) => m.length > 3 && titre.has(m)).length;
    const suite = libres.filter((c) => c.domaine === domaine).sort((a, b) => proche(b) - proche(a))[0];
    if (!suite) continue;
    domaines.add(domaine);
    choix.push({
      formation: suite,
      raison: f.examen === "REUSSI" ? `Certification obtenue avec « ${f.titre} » : visez la suivante.`
        : f.success !== null && f.success >= SEUILS.excellence ? `Vous avez réussi « ${f.titre} » à ${Math.round(f.success)} % : visez plus haut.`
        : f.success !== null && f.success < SEUILS.reussite ? `Pour consolider « ${f.titre} ».`
        : `Pour aller plus loin après « ${f.titre} ».`,
    });
  }
  for (const c of libres) if (!prise(c) && !domaines.has(c.domaine)) { domaines.add(c.domaine); choix.push({ formation: c, raison: "Pour découvrir un nouveau domaine." }); }
  for (const c of libres) if (!prise(c)) choix.push({ formation: c, raison: "Pour élargir vos compétences." });
  return choix.slice(0, max);
}

// Identifiant d'une demande faite depuis l'espace membre (le préfixe la distingue de Box'A).
export const DEMANDE_PREFIXE = "membre-";
export const demandeId = (memberId: string, ref: string) => `${DEMANDE_PREFIXE}${memberId}-${ref}`;

// Classement du grand prix : ex æquo au même rang, membres sans point écartés.
export function classer<T extends { points: number }>(liste: T[]): (T & { rang: number })[] {
  const tri = liste.filter((x) => x.points > 0).sort((a, b) => b.points - a.points);
  return tri.map((x) => ({ ...x, rang: 1 + tri.filter((y) => y.points > x.points).length }));
}
