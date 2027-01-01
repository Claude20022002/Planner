// Rôle : ce que les outils gardent tant que l'application est ouverte (MOB-30) : minuteur, classes et noms. Rien n'est écrit sur le téléphone.
import { Vibration } from 'react-native';
import { annoncer } from '../../ui/annoncer';
import { haptiqueActif } from '../../ui/haptique';
import { programmerFinMinuteur, retirerFinMinuteur } from './finMinuteur';
import { NOM_MAX, lancer, pret, resteA, suspendre } from './minuteur';
import { textesMinuteur } from './textesMinuteur';

const VIBRATION_FIN = [0, 500, 250, 500];
// `session` change à la déconnexion : une lecture partie avant n'écrit plus rien
const depart = () => ({ session: {}, minuteur: pret(5 * 60), nomMinuteur: '', notificationMinuteur: null, classes: null, derniere: null, listes: {} });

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

const retirerAlarme = () => {
  clearTimeout(alarme);
  alarme = null;
  return retirerFinMinuteur();
};

export const reglerMinuteur = (secondes) => {
  if (etat.minuteur.fin === null && !etat.minuteur.enPause) garder({ minuteur: pret(secondes) });
};

/** Le nom reste quand la durée change, comme sur un iPhone ; il part avec la déconnexion */
export const nommerMinuteur = (nom) => garder({ nomMinuteur: nom.slice(0, NOM_MAX) });

export const lancerMinuteur = (langue) => {
  const minuteur = lancer(etat.minuteur, Date.now());
  if (minuteur === etat.minuteur) return;
  let signale = false;
  const signalerFin = () => {
    if (signale || etat.minuteur !== minuteur || alarme !== null) return;
    if (['programmation', 'programmee'].includes(etat.notificationMinuteur)) return;
    signale = true;
    if (haptiqueActif()) Vibration.vibrate(VIBRATION_FIN);
    annoncer(textesMinuteur(langue).termine);
  };
  // Le prof peut quitter cet écran pendant que le temps passe.
  alarme = setTimeout(() => {
    alarme = null;
    signalerFin();
  }, resteA(minuteur, Date.now()));
  garder({ minuteur, notificationMinuteur: null });
  const programmation = programmerFinMinuteur(minuteur.fin, langue, () => {
    if (etat.minuteur === minuteur) garder({ notificationMinuteur: 'programmation' });
  }, etat.nomMinuteur.trim());
  return programmation.then((notificationMinuteur) => {
    if (etat.minuteur !== minuteur) return;
    garder({ notificationMinuteur });
    signalerFin();
  });
};

export const suspendreMinuteur = () => {
  const minuteur = suspendre(etat.minuteur, Date.now());
  if (minuteur === etat.minuteur) return;
  const retrait = retirerAlarme();
  garder({ minuteur });
  return retrait;
};

export const annulerMinuteur = () => {
  const retrait = retirerAlarme();
  garder({ minuteur: pret(etat.minuteur.duree / 1000), notificationMinuteur: null });
  return retrait;
};

/** À la déconnexion : les noms d'un compte ne restent pas pour le suivant */
export const viderOutils = () => {
  const retrait = retirerAlarme();
  etat = depart();
  abonnes.forEach((abonne) => abonne());
  return retrait;
};
