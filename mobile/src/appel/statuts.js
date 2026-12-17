/**
 * Règles pures de l'appel d'une séance (MOB-02) : statut d'une ligne, compteur, droit d'appel et
 * raison d'un refus. Aucune règle de droits n'est recopiée ici : `peutFaireLAppel` ne lit que le
 * `peut_appeler` calculé côté serveur, et vérifie la seule chose que la liste ne dit pas : le jour.
 */
import { maintenantEcole } from '../../../shared/dates.js';
import { toLocalISODate } from '../../../shared/session.js';

/** Les trois statuts d'une ligne, dans l'ordre du cycle : présent, puis retard, puis absent. */
export const STATUTS_APPEL = ['present', 'retard', 'absent'];

/** Statut suivant d'une ligne ; un statut inconnu repart de « présent ». */
export const statutSuivant = (statut) => STATUTS_APPEL[(STATUTS_APPEL.indexOf(statut) + 1) % STATUTS_APPEL.length];

/** Statut d'une ligne, ramené à l'un des trois connus. */
export const statutDe = (etudiant) => (STATUTS_APPEL.includes(etudiant?.statut) ? etudiant.statut : 'absent');

/**
 * Compteur au-dessus de la liste : les retards comptent comme présents (ils sont dans la salle) et
 * sont rappelés à part, comme dans la réponse du serveur.
 */
export const compter = (etudiants = []) => ({
  presents: etudiants.filter((e) => statutDe(e) !== 'absent').length,
  retards: etudiants.filter((e) => statutDe(e) === 'retard').length,
  attendus: etudiants.length,
});

/**
 * L'appel se fait le jour même (un autre jour, le serveur le refuse) et seulement quand le serveur
 * en a donné le droit : enseignant principal, ou co-enseignant accepté (`peut_appeler`).
 */
export const peutFaireLAppel = (seance, maintenant = maintenantEcole()) =>
  Boolean(seance?.peutAppeler) &&
  seance.status !== 'annule' &&
  Boolean(seance.start) &&
  toLocalISODate(seance.start) === toLocalISODate(maintenant);

/**
 * Raison lisible d'un refus : une clé de phrase, jamais un code du serveur. Le réseau manque, la
 * séance n'est pas la sienne, ou ce n'est pas le jour ; sinon l'échec générique.
 */
export const raisonDuRefus = (erreur) => {
  if (erreur?.code === 'RESEAU') return 'reseau';
  if (erreur?.statut === 403) return 'droit';
  if (erreur?.statut === 404) return 'introuvable';
  if (erreur?.statut === 409) return 'moment';
  return 'echec';
};