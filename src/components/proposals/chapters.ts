import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";

gsap.registerPlugin(ScrollTrigger, SplitText);
export { gsap, ScrollTrigger, SplitText };

// Outils communs aux propositions E, F et G : un texte par chapitre ([data-chapter]), dont le
// titre ([data-title]) arrive lettre par lettre. Tout est posé sur une timeline liée au défilement,
// donc réversible dans les deux sens.

export function splitTitle(chapter: HTMLElement) {
  const title = chapter.querySelector<HTMLElement>("[data-title]");
  return title ? (new SplitText(title, { type: "words,chars" }).chars as HTMLElement[]) : [];
}

export function chapterIn(tl: gsap.core.Timeline, chapter: HTMLElement, at: number, duration = .7) {
  const chars = splitTitle(chapter);
  const rest = chapter.querySelectorAll("[data-rest]");
  tl.fromTo(chapter, { autoAlpha: 0 }, { autoAlpha: 1, duration: duration * .25, ease: "none" }, at);
  tl.fromTo(chars, { yPercent: 90, rotateX: -70, opacity: 0 }, { yPercent: 0, rotateX: 0, opacity: 1, duration: duration * .6, stagger: { amount: duration * .4 }, ease: "back.out(1.6)" }, at);
  tl.fromTo(rest, { y: 26, opacity: 0 }, { y: 0, opacity: 1, duration: duration * .5, stagger: .06, ease: "power2.out" }, at + duration * .45);
}

export function chapterOut(tl: gsap.core.Timeline, chapter: HTMLElement, at: number, duration = .35) {
  tl.to(chapter, { autoAlpha: 0, y: -50, duration, ease: "power2.in" }, at);
}

// Premier chapitre : il joue au chargement, sans attendre le défilement.
export function chapterIntro(chapter: HTMLElement, delay = .3) {
  gsap.from(splitTitle(chapter), { yPercent: 90, rotateX: -70, opacity: 0, duration: .9, stagger: .025, delay, ease: "back.out(1.7)" });
  gsap.from(chapter.querySelectorAll("[data-rest]"), { y: 24, opacity: 0, duration: .8, stagger: .1, delay: delay + .5, ease: "power3.out" });
}

// Pseudo-aléa déterministe : même rendu à chaque chargement.
export const hash = (n: number) => Math.abs(Math.sin(n * 12.9898 + 78.233) * 43758.5453) % 1;
export const clamp01 = (x: number) => Math.min(1, Math.max(0, x));
export const smooth = (a: number, b: number, x: number) => { const t = clamp01((x - a) / (b - a)); return t * t * (3 - 2 * t); };
