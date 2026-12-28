// Rôle : règle de retard d'un devoir côté enseignant (COU-02, lot 2) : lire la saisie (date limite, règle, fin des dépôts), la dire en une phrase, et ce qui reste possible quand on ne peut que donner plus de temps.
import { aujourdhui, heureEcole } from '../../../../shared/dates.js';
import { jourEtHeure } from '../../quand';
import { HEURE_PAR_DEFAUT, verifierEcheance } from '../choixDate';

export const REGLES = ['accepter', 'delai', 'fermer'];
export const ECHEANCE_VIDE = { jour: '', heure: HEURE_PAR_DEFAUT };

const deux = (n) => String(n).padStart(2, '0');

/** Une date du serveur en saisie, au jour et à l'heure de l'école. */
export const enSaisie = (iso) => {
  const d = new Date(iso ?? NaN);
  if (Number.isNaN(d.getTime())) return ECHEANCE_VIDE;
  const { heures, minutes } = heureEcole(d);
  return { jour: aujourdhui(d), heure: `${deux(heures)}:${deux(minutes)}` };
};

/**
 * Lit `{ limite, regle, fermeture }` (deux saisies `{ jour, heure }`). Rend `{ instant, regle, fermeture }`, ou
 * `{ erreurs }` avec la clé de texte de chaque champ refusé.
 */
export const lireEcheance = ({ limite, regle, fermeture }, maintenant = new Date()) => {
  const erreurs = {};
  const lue = verifierEcheance(limite, maintenant);
  if (lue.erreur) erreurs.date = lue.erreur;
  let fin = null;
  if (regle === 'delai') {
    const seconde = verifierEcheance(fermeture, maintenant);
    if (seconde.erreur) erreurs.fermeture = seconde.erreur;
    else if (lue.instant && seconde.instant <= lue.instant) erreurs.fermeture = 'fermetureAvant';
    else fin = seconde.instant;
  }
  return Object.keys(erreurs).length ? { erreurs } : { instant: lue.instant, regle, fermeture: fin };
};

const pareille = (a, b) => a.jour === b.jour && a.heure === b.heure;

/**
 * Lit « Donner plus de temps » : seulement ce qui change, prêt pour le serveur, ou `{ erreurs }`. Une date laissée
 * telle quelle n'est pas relue : elle peut être passée quand seule la règle s'assouplit.
 */
export const lirePlusDeTemps = (devoir, { limite, regle, fermeture }, maintenant = new Date()) => {
  const erreurs = {};
  const change = {};
  const actuelle = new Date(devoir.date_limite);
  let instant = actuelle;
  if (!pareille(limite, enSaisie(devoir.date_limite))) {
    const lue = verifierEcheance(limite, maintenant);
    if (lue.erreur || lue.instant <= actuelle) erreurs.date = lue.erreur ?? 'plusTard';
    else {
      instant = lue.instant;
      change.date_limite = instant.toISOString();
    }
  }
  if (regle !== devoir.regle_retard) change.regle_retard = regle;
  if (regle === 'delai') {
    const avant = devoir.regle_retard === 'delai' ? devoir.date_fermeture : null;
    const gardee = avant && pareille(fermeture, enSaisie(avant));
    const lue = gardee ? { instant: new Date(avant) } : verifierEcheance(fermeture, maintenant);
    if (lue.erreur) erreurs.fermeture = lue.erreur;
    else if (lue.instant <= instant) erreurs.fermeture = 'fermetureAvant';
    else if (avant && lue.instant < new Date(avant)) erreurs.fermeture = 'plusTard';
    else if (!gardee) change.date_fermeture = lue.instant.toISOString();
  }
  if (!Object.keys(erreurs).length && !Object.keys(change).length) erreurs.date = 'plusTard';
  return Object.keys(erreurs).length ? { erreurs } : { change };
};

/** « Les copies en retard sont acceptées » ; « … jusqu'au 14 janv., 23 h 59 » ; « Aucun dépôt après la date limite ». */
export const direRegle = (devoir, t, langue) => t(`app.devoirsEnseignant.regles.${devoir.regle_retard}Dit`, { date: jourEtHeure(devoir.date_fermeture, langue) });

/** Règles encore possibles : aucune qui retirerait du temps (le serveur les refuserait). */
export const reglesPossibles = (actuelle) => ({ accepter: ['accepter'], delai: ['accepter', 'delai'] }[actuelle] ?? REGLES);
