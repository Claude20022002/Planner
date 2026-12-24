// Rôle : avis de retard de l'enseignant au groupe (MOB-16, lot 2, Q10) : quand le proposer, les heures d'arrivée au choix, le texte prérempli.
import { toLocalISODate } from '../../../../shared/session.js';
import { heure } from '../../quand';
import { classeDeLaSeance } from '../../seance/donnees';
import { textesSeance } from './textes';

/** Minutes de retard proposées après le début de la séance (question 2 du plan, visée le 24 déc.) */
export const MINUTES_RETARD = [5, 10, 15, 20, 30];

const deuxChiffres = (n) => String(n).padStart(2, '0');
const hhmm = (d) => `${deuxChiffres(d.getHours())}:${deuxChiffres(d.getMinutes())}`;

/** Heures « HH:MM » : début + 5, 10, 15, 20 et 30 minutes, avant la fin de la séance */
export const heuresArrivee = (seance) => {
  const debut = seance?.start;
  if (!(debut instanceof Date) || Number.isNaN(debut.getTime())) return [];
  const fin = seance.end instanceof Date ? seance.end.getTime() : Infinity;
  return MINUTES_RETARD.map((m) => new Date(debut.getTime() + m * 60_000)).filter((d) => d.getTime() < fin).map(hhmm);
};

/**
 * Le titulaire de la séance, le jour même, tant qu'elle n'est ni annulée ni terminée, et si son groupe est connu.
 * `maintenant` : l'heure de l'école dans le modèle des séances (useMaintenant).
 */
export const peutPrevenirRetard = (seance, idUtilisateur, maintenant) => {
  if (idUtilisateur == null || String(seance?.teacherId) !== String(idUtilisateur)) return false;
  if (seance.status === 'annule' || !(maintenant instanceof Date)) return false;
  if (seance.date !== toLocalISODate(maintenant)) return false;
  if (!(seance.end instanceof Date) || seance.end <= maintenant) return false;
  return Boolean(classeDeLaSeance(seance)) && heuresArrivee(seance).length > 0;
};

/** Titre et message préremplis (question 3 du plan), modifiables avant l'envoi */
export const texteRetard = (seance, heureArrivee, langue) => {
  const tx = textesSeance(langue);
  return {
    titre: tx.titreRetard(seance?.course ?? ''),
    corps: heureArrivee ? tx.corpsRetard(heure(heureArrivee, langue), heure(seance?.startLabel, langue)) : '',
  };
};
