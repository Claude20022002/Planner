// Rôle : le registre des roues d'un formulaire : son bouton arrête les siennes sur le cran affiché, pas celles d'un autre écran resté ouvert.
import { createContext, useState } from 'react';

/** Une roue s'inscrit par sa fonction `poser`, qui l'arrête si elle tourne. */
export const creerRegistre = () => {
  const roues = new Set();
  const enCours = new Set();
  const abonnes = new Set();
  const signaler = (poser, tourne) => {
    if (enCours.has(poser) === tourne) return;
    if (tourne) enCours.add(poser);
    else enCours.delete(poser);
    abonnes.forEach((abonne) => abonne());
  };
  return {
    signaler,
    inscrire: (poser) => {
      roues.add(poser);
      return () => {
        roues.delete(poser);
        signaler(poser, false);
      };
    },
    /** À appeler au début d'un « Démarrer » ou d'un « Valider », avant de lire la valeur. */
    poser: () => roues.forEach((poser) => poser()),
    enMouvement: () => enCours.size > 0,
    suivre: (abonne) => {
      abonnes.add(abonne);
      return () => { abonnes.delete(abonne); };
    },
  };
};

/** Donné par BandeRoues, lu par chaque Roue */
export const ContexteRoues = createContext(null);

export const useRegistreRoues = () => useState(creerRegistre)[0];
