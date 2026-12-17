// Montage du manifeste en séquences à la cadence de la vidéo.
import { FPS } from "../theme";
import parcours from "./parcours.json";

export type Point = { x: number; y: number; a: number };
// appli : nom affiché en tête de la bannière (« Planner » par défaut).
export type Banniere = { titre: string; texte: string; a: number; appli?: string };
// Seconde prise qui recouvre la première par un volet, à l’instant a (changement d’établissement).
export type Masque = { x: number; y: number; l: number; h: number; couleur: string };
export type Relais = { clip: string; debut: number; a: number };
export type Etape = {
  clip: string;
  debut: number;
  duree: number;
  titre: string;
  sousTitre: string;
  // b : fin du zoom en secondes (sinon 1,8 s après a).
  zoom: (Point & { echelle: number; b?: number }) | null;
  point: Point | null;
  banniere?: Banniere;
  relais?: Relais;
  // Rectangle de la couleur du fond, posé sur un détail à cacher (fractions de l’écran).
  masque?: Masque;
};

export const enImages = (secondes: number) => Math.round(secondes * FPS);
export const OUVERTURE = enImages(3);
export const FERMETURE = enImages(4);
export const TRANSITION = 12;

let debut = OUVERTURE;
const etapes: Etape[] = parcours;
export const plans = etapes.map((etape) => {
  const duree = enImages(etape.duree);
  const plan = { etape, debut, duree };
  debut += duree;
  return plan;
});
export const DUREE_PARCOURS = debut + FERMETURE;

export const mesurerParcours = () => {
  if (DUREE_PARCOURS > enImages(90)) {
    throw new Error(`Parcours de ${DUREE_PARCOURS / FPS} s : le montage est limité à 90 s, cartons compris.`);
  }
  for (const { etape, duree } of plans) {
    if (!Number.isFinite(etape.debut) || etape.debut < 0 || !Number.isFinite(duree) || duree < TRANSITION) {
      throw new Error(`Temps de prise invalide pour « ${etape.titre} ».`);
    }
  }
  return { durationInFrames: DUREE_PARCOURS };
};
