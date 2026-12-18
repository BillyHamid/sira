// Relief des photos des locaux (proposition J). Coordonnées : photo ramenée à 1500 × 1000.
//
// Pour un plan photographié, l'inverse de la profondeur (1/z) varie linéairement dans l'image. Une pièce
// est donc le maximum de quelques fonctions linéaires (sol, plafond, murs), plus quelques objets
// délimités par un contour. Les constantes sont mesurées sur les lignes de fuite de chaque photo.
// Chaque objet est découpé sur son propre plan : ses bords restent nets quand on avance.
// Le mur du fond vaut 1 ; 2 = deux fois plus près.

type P = readonly [number, number];
type Plane = (x: number, y: number) => number;
type Thing = { shape: readonly P[]; inv: Plane };
export type Room = {
  id: string; src: string; // photo : /locaux/<src>-fond.webp (pièce vide) et /locaux/<src>-objets.webp
  name: string;
  focus: P; // centre du cadrage quand l'écran rogne la photo
  foe: P; // point vers lequel la caméra avance
  portal: readonly P[]; // ouverture vers la pièce suivante (contour convexe, sens horaire)
  portalInv: number;
  planes: readonly Plane[]; things: readonly Thing[];
};

const flat = (v: number): Plane => () => v;

export const ROOMS: readonly Room[] = [
  {
    id: "accueil", src: "/locaux/accueil", name: "Accueil", focus: [760, 480], foe: [636, 374], portalInv: 1,
    portal: [[636, 296], [701, 337], [701, 411], [636, 452], [571, 411], [571, 337]], // le cube du logo
    planes: [flat(1), (_, y) => (y - 495) / 290, (_, y) => (495 - y) / 465, (x) => (x - 930) / 515],
    things: [
      { shape: [[0, 0], [200, 0], [205, 480], [22, 482], [40, 750], [0, 750]], inv: flat(1.35) },
      { shape: [[514, 482], [517, 462], [530, 447], [560, 443], [615, 443], [638, 450], [645, 484]], inv: flat(1.65) },
      { shape: [[811, 566], [822, 470], [832, 448], [855, 441], [935, 442], [952, 454], [962, 566]], inv: flat(1.4) },
      { shape: [[687, 567], [1080, 567], [1143, 598], [687, 594]], inv: (_, y) => (y - 495) / 60 },
      { shape: [[20, 484], [688, 482], [688, 592], [368, 592], [380, 975], [100, 992], [40, 750]], inv: flat(1.66) },
      { shape: [[367, 590], [1143, 598], [1132, 1000], [380, 975]], inv: flat(1.7) },
      { shape: [[759, 591], [759, 548], [776, 546], [770, 492], [771, 466], [792, 455], [797, 430], [813, 426], [814, 452], [838, 470], [837, 508], [813, 513], [807, 548], [807, 591]], inv: flat(1.4) },
      { shape: [[0, 750], [80, 752], [100, 1000], [0, 1000]], inv: flat(2.2) },
    ],
  },
  {
    id: "salle", src: "/locaux/salle", name: "Salle de formation", focus: [750, 470], foe: [773, 263], portalInv: 1,
    portal: [[656, 197], [891, 198], [887, 330], [656, 329]], // l'écran
    planes: [flat(1), (_, y) => (y - 232) / 238, (_, y) => (232 - y) / 75, (x) => (740 - x) / 260, (x) => (x - 740) / 380],
    things: [
      { shape: [[580, 405], [880, 405], [1345, 980], [60, 965]], inv: (_, y) => (y - 232) / 151 },
      { shape: [[0, 660], [100, 585], [190, 560], [330, 470], [430, 425], [550, 370], [580, 405], [60, 965], [40, 1000], [0, 900]], inv: (x) => (740 - x) / 152 },
      { shape: [[880, 405], [940, 370], [1015, 400], [1090, 440], [1230, 500], [1330, 560], [1500, 690], [1420, 1000], [1345, 980]], inv: (x) => (x - 740) / 126 },
      { shape: [[165, 880], [400, 865], [610, 880], [615, 1000], [165, 1000]], inv: flat(5) },
      { shape: [[845, 935], [1050, 916], [1320, 945], [1325, 1000], [845, 1000]], inv: flat(5.1) },
    ],
  },
  {
    id: "cafe", src: "/locaux/cafe", name: "Espace café", focus: [780, 490], foe: [832, 311], portalInv: 1,
    portal: [[759, 223], [908, 222], [904, 399], [759, 398]], // la baie vitrée
    planes: [flat(1), (_, y) => (y - 284) / 300, (_, y) => (284 - y) / 156, (x) => (918 - x) / 518, (x) => (x - 918) / 177],
    things: [
      { shape: [[337, 278], [515, 273], [525, 600], [497, 610], [340, 440]], inv: flat(1.15) },
      { shape: [[725, 497], [968, 503], [1083, 1000], [300, 975]], inv: (_, y) => (y - 284) / 174 },
      { shape: [[0, 545], [390, 427], [488, 430], [110, 566]], inv: (_, y) => (y - 284) / 115 },
      { shape: [[110, 564], [488, 432], [500, 728], [215, 1000], [160, 1000]], inv: (x) => (918 - x) / 333 },
      { shape: [[0, 545], [110, 564], [162, 1000], [0, 1000]], inv: flat(2.44) },
      { shape: [[992, 600], [1000, 560], [1012, 510], [1025, 506], [1030, 525], [1015, 575], [996, 615]], inv: flat(1.7) },
      { shape: [[1008, 690], [1022, 640], [1034, 560], [1045, 549], [1054, 565], [1045, 620], [1018, 695]], inv: flat(2.1) },
      { shape: [[1018, 735], [1040, 640], [1055, 590], [1068, 588], [1073, 610], [1060, 665], [1030, 745]], inv: flat(2.5) },
      { shape: [[1028, 770], [1052, 690], [1078, 638], [1095, 640], [1100, 670], [1080, 740], [1045, 820]], inv: flat(2.8) },
      { shape: [[1050, 850], [1085, 768], [1105, 763], [1128, 800], [1133, 840], [1085, 972], [1072, 930]], inv: flat(3.4) },
      { shape: [[691, 498], [712, 493], [717, 508], [696, 530]], inv: flat(1.35) },
      { shape: [[638, 545], [662, 538], [669, 560], [642, 586]], inv: flat(1.65) },
      { shape: [[597, 580], [630, 572], [637, 600], [602, 630]], inv: flat(1.9) },
      { shape: [[537, 635], [580, 613], [595, 640], [545, 692]], inv: flat(2.2) },
      { shape: [[320, 850], [360, 778], [410, 767], [441, 800], [345, 924]], inv: flat(3.1) },
      { shape: [[745, 498], [748, 470], [760, 466], [815, 466], [823, 473], [822, 498]], inv: flat(1.22) },
      { shape: [[847, 500], [846, 474], [855, 467], [915, 467], [924, 474], [925, 501]], inv: flat(1.22) },
      { shape: [[805, 500], [806, 490], [832, 485], [859, 501]], inv: flat(1.24) },
    ],
  },
  {
    id: "salon", src: "/locaux/salon", name: "Salon", focus: [900, 520], foe: [960, 560], portalInv: 1, portal: [],
    planes: [(x) => 2.056 - .001373 * x, (x) => .551 + .000488 * x, (_, y) => (y - 380) / 310, (_, y) => (380 - y) / 180, (x) => 1.25 + (x - 1415) / 60],
    things: [
      { shape: [[583, 590], [640, 560], [760, 585], [806, 600], [804, 765], [695, 828], [588, 785]], inv: flat(1.38) },
      { shape: [[835, 590], [940, 540], [1047, 580], [1045, 735], [1005, 778], [838, 748]], inv: flat(1.25) },
      { shape: [[838, 690], [880, 640], [945, 640], [978, 690], [978, 800], [972, 852], [838, 852]], inv: flat(1.5) },
      { shape: [[1070, 500], [1325, 472], [1310, 787], [1068, 752]], inv: flat(1.29) },
    ],
  },
];

// Relief de la pièce vide (sol, plafond, murs), échantillonné sur une grille.
export function depthGrid(room: Room, cols: number, rows: number) {
  const inv = new Float32Array((cols + 1) * (rows + 1));
  for (let r = 0; r <= rows; r++) for (let c = 0; c <= cols; c++) {
    const x = (c / cols) * 1500, y = (r / rows) * 1000;
    inv[r * (cols + 1) + c] = Math.min(6, Math.max(.9, ...room.planes.map((plane) => plane(x, y))));
  }
  return inv;
}
