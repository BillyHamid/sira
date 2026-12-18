// Loader d'arrivée (components/SiteLoader) : une fois par visite.
// Ce script, placé dans le <head>, s'exécute avant le premier affichage : si la visite a déjà vu
// le loader (ou si le visiteur limite les animations), il le masque d'emblée via data-intro="vu".
export const INTRO_CLE = "box-intro-vue";
export const INTRO_SCRIPT = `try{if(sessionStorage.getItem("${INTRO_CLE}")||matchMedia("(prefers-reduced-motion: reduce)").matches)document.documentElement.dataset.intro="vu"}catch(e){}`;
