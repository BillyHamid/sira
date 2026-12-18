// Indicateurs de l'espace membre. Fonctions pures, testées dans tests/member.test.ts.

// Année d'une formation : celle écrite dans la période (texte libre), sinon celle de sa création.
export function formationYear(dateDebut: string | null, createdAt: Date): number {
  const years = dateDebut?.match(/\b20\d{2}\b/g);
  return years ? Number(years[years.length - 1]) : createdAt.getFullYear();
}

// Mois (1 à 12) lu dans la période, même date que l'année ; null si elle n'est pas écrite en chiffres.
export function formationMonth(dateDebut: string | null): number | null {
  const dates = [...(dateDebut?.matchAll(/\b(\d{1,2})[/.-](20\d{2})\b/g) ?? [])];
  const month = Number(dates.at(-1)?.[1]);
  return month >= 1 && month <= 12 ? month : null;
}

export function average(values: number[]): number | null {
  return values.length ? values.reduce((a, b) => a + b, 0) / values.length : null;
}

// Mention correspondant à une note sur 20.
export function mention(note: number): string {
  if (note >= 16) return "Très bien";
  if (note >= 14) return "Bien";
  if (note >= 12) return "Assez bien";
  if (note >= 10) return "Passable";
  return "À renforcer";
}

// Formations par année, sans trou, jusqu'à l'année en cours (6 dernières années au plus).
export function countByYear(years: number[], currentYear: number): { year: number; count: number }[] {
  if (!years.length) return [];
  const last = Math.max(currentYear, ...years);
  const first = Math.max(Math.min(...years), last - 5);
  return Array.from({ length: last - first + 1 }, (_, i) => {
    const year = first + i;
    return { year, count: years.filter((y) => y === year).length };
  });
}

// Le nom saisi au quiz correspond-il au membre ? Évite d'attribuer à quelqu'un la copie
// d'une autre personne qui aurait utilisé le même téléphone.
export function sameIdentity(playerName: string, prenom: string, nom: string): boolean {
  const words = (s: string) =>
    s.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase().split(/[^a-z0-9]+/).filter((w) => w.length > 1);
  const player = new Set(words(playerName));
  return words(prenom).some((w) => player.has(w)) && words(nom).some((w) => player.has(w));
}

export const noteLabel = (note: number) =>
  `${note.toLocaleString("fr-FR", { maximumFractionDigits: 1 })}/20`;

type Suivi = { year: number; success: number | null; note: number | null };

// Chiffres clés d'une liste de formations.
export function totals(list: Suivi[]) {
  return {
    formations: list.length,
    quiz: average(list.flatMap((f) => f.success ?? [])),
    note: average(list.flatMap((f) => f.note ?? [])),
  };
}

// Évolution d'un indicateur : année choisie contre la précédente, ou dernière contre première sans choix.
export function evolution(list: Suivi[], key: keyof ReturnType<typeof totals>, year: number | null): { delta: number; since: number } | null {
  const points = [...new Set(list.map((f) => f.year))].sort((a, b) => a - b)
    .flatMap((y) => { const value = totals(list.filter((f) => f.year === y))[key]; return value === null ? [] : [{ y, value }]; });
  const end = year === null ? points.length - 1 : points.findIndex((p) => p.y === year);
  const start = year === null ? 0 : end - 1;
  if (start < 0 || end <= start) return null;
  return { delta: points[end].value - points[start].value, since: points[start].y };
}
