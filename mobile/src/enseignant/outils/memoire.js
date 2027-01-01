// Rôle : ce que les outils gardent tant que l'application est ouverte (MOB-30) : minuteur, classes et noms. Rien n'est écrit sur le téléphone.
import { Vibration } from 'react-native';
import { haptiqueActif } from '../../ui/haptique';
import { lancer, pret, resteA, suspendre } from './minuteur';

const VIBRATION_FIN = [0, 500, 250, 500];
// `session` change à la déconnexion : une lecture partie avant n'écrit plus rien
const depart = () => ({ session: {}, minuteur: pret(5 * 60), classes: null, derniere: null, listes: {} });

let etat = depart();
let alarme = null;
const abonnes = new Set();

export const lireOutils = () => etat;
export const suivreOutils = (abonne) => {
  abonnes.add(abonne);
  return () => abonnes.delete(abonne);
};
export const garder = (champs) => {
  etat = { ...etat, ...champs };
  abonnes.forEach((abonne) => abonne());
};

/** Garde ce qui concerne une classe : { eleves, tour, groupes } */
export const garderListe = (cle, champs) => garder({ listes: { ...etat.listes, [cle]: { ...etat.listes[cle], ...champs } } });

const poser = (minuteur) => {
  clearTimeout(alarme);
  alarme = null;
  garder({ minuteur });
  if (minuteur.fin === null) return;
  // Posée ici et non dans l'écran : le prof peut ouvrir une autre page pendant que le temps passe
  alarme = setTimeout(() => {
    alarme = null;
    if (haptiqueActif()) Vibration.vibrate(VIBRATION_FIN);
    garder({ minuteur: { ...etat.minuteur } });
  }, resteA(minuteur, Date.now()));
};

export const reglerMinuteur = (secondes) => poser(pret(secondes));
export const lancerMinuteur = () => poser(lancer(etat.minuteur, Date.now()));
export const suspendreMinuteur = () => poser(suspendre(etat.minuteur, Date.now()));

/** À la déconnexion : les noms d'un compte ne restent pas pour le suivant */
export const viderOutils = () => {
  clearTimeout(alarme);
  alarme = null;
  etat = depart();
  abonnes.forEach((abonne) => abonne());
};
