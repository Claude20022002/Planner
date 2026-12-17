// Montage de la présentation HESTIM : ouverture, cartons de chapitre, plans et fin, à la cadence de la vidéo.
import { enImages, type Etape } from "../parcours/plans";
import manifeste from "./hestim.json";

export const OUVERTURE_H = enImages(4);
export const CARTON_H = enImages(2);
export const FERMETURE_H = enImages(4.5);
// Fondu d’entrée et de sortie de chaque plan, plus lent que celui du parcours (12 images).
export const FONDU_H = 15;
export const DUREE_MAX_H = enImages(125);

type Chapitre = { numero: string; titre: string; plans: Etape[] };
export type Bloc =
  | { type: "carton"; debut: number; duree: number; numero: string; titre: string }
  | { type: "plan"; debut: number; duree: number; etape: Etape; chapitre: string };

const chapitres = manifeste.chapitres as Chapitre[];
let curseur = OUVERTURE_H;
export const blocs: Bloc[] = [];
for (const { numero, titre, plans } of chapitres) {
  blocs.push({ type: "carton", debut: curseur, duree: CARTON_H, numero, titre });
  curseur += CARTON_H;
  for (const etape of plans) {
    const duree = enImages(etape.duree);
    blocs.push({ type: "plan", debut: curseur, duree, etape, chapitre: `${numero} · ${titre}` });
    curseur += duree;
  }
}
export const DUREE_H = curseur + FERMETURE_H;

export const mesurerHestim = () => {
  if (DUREE_H > DUREE_MAX_H) {
    throw new Error(`Présentation de ${DUREE_H / 30} s : la limite est de 125 s, cartons compris.`);
  }
  for (const bloc of blocs) {
    if (bloc.type === "plan" && (bloc.etape.debut < 0 || bloc.duree < 2 * FONDU_H)) {
      throw new Error(`Temps de prise invalide pour « ${bloc.etape.titre} ».`);
    }
  }
  return { durationInFrames: DUREE_H };
};
