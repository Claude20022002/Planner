// Rôle : ce que dit la ligne « Appel » d'une classe (MOB-30, avenant 1) : l'appel du jour, la prochaine séance, ou rien de prévu. Le droit d'appeler vient du serveur.
import { toLocalISODate } from '../../../shared/session.js';
import { peutFaireLAppel } from '../appel/statuts';

/** Jusqu'où chercher la prochaine séance : deux semaines, comme la réponse ordinaire du serveur */
export const HORIZON_JOURS = 14;

/** Une séance annulée, ou reportée sans date encore, ne se tient pas */
const seTient = (seance) => !['annule', 'a_reprogrammer'].includes(seance.status);

/** Un cours commun réunit plusieurs groupes (`id_groupes`) ; un serveur plus ancien ne donne que celui de la séance */
const reunit = (raw, idGroupe) => [raw?.groupe?.id_groupe, ...(raw?.id_groupes ?? [])].some((id) => Number(id) === Number(idGroupe));

export const seancesDeLaClasse = (seances, idCours, idGroupe) =>
  (seances ?? []).filter((s) => s.start && seTient(s) && Number(s.raw?.cours?.id_cours) === Number(idCours) && reunit(s.raw, idGroupe));

/**
 * `aAppeler` : les séances du jour dont le prof peut faire l'appel.
 * `sansDroit` : une séance a lieu aujourd'hui, et aucune ne lui revient.
 * `prochaine` : la première séance des jours suivants, ou null.
 */
export const etatAppel = (seances, maintenant) => {
  const jour = toLocalISODate(maintenant);
  const duJour = seances.filter((s) => toLocalISODate(s.start) === jour);
  const aAppeler = duJour.filter((s) => peutFaireLAppel(s, maintenant));
  return {
    aAppeler,
    sansDroit: duJour.length > 0 && !aAppeler.length,
    prochaine: seances.find((s) => toLocalISODate(s.start) > jour) ?? null,
  };
};
