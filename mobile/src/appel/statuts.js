/**
 * Règles pures de l'appel d'une séance (MOB-02, PR B) : statut d'une ligne, compteur, droit d'appel et
 * raison d'un refus. Aucune règle de droits n'est recopiée ici : `peutFaireLAppel` ne lit que le
 * `peut_appeler` calculé par le serveur (`peutFaireAppel`, services/presences/appel.js), et vérifie
 * la seule chose que la liste ne dit pas : le jour de la séance.
 */
import { maintenantEcole } from '../../../shared/dates.js';
import { toLocalISODate } from '../../../shared/session.js';

/** Les trois statuts d'une ligne, dans l'ordre du cycle : présent → retard → absent → présent. */
export const STATUTS_APPEL = ['present', 'retard', 'absent'];

/** Statut suivant d'une ligne ; un statut inconnu repart de « présent ». */
export const statutSuivant = (statut) => STATUTS_APPEL[(STATUTS_APPEL.indexOf(statut) + 1) % STATUTS_APPEL.length];

/** Statut d'une ligne, ramené à l'un des trois connus. */
export const statutDe = (etudiant) => (STATUTS_APPEL.includes(etudiant?.statut) ? etudiant.statut : 'absent');

/**
 * Compteur au-dessus de la liste : les présents comptent les retards (ils sont dans la salle), les
 * retards sont rappelés à part, comme dans la réponse du serveur.
 */
export const compter = (etudiants = []) => ({
  presents: etudiants.filter((e) => statutDe(e) !== 'absent').length,
  retards: etudiants.filter((e) => statutDe(e) === 'retard').length,
  attendus: etudiants.length,
});

/**
 * L'appel se fait le jour même (le serveur le refuse un autre jour, 409) et seulement si le serveur
 * en a donné le droit : enseignant principal ou co-enseignant accepté (`peut_appeler`).
 */
export const peutFaireLAppel = (seance, maintenant = maintenantEcole()) =>
  Boolean(seance?.peutAppeler) &&
  seance.status !== 'annule' &&
  Boolean(seance.start) &&
  toLocalISODate(seance.start) === toLocalISODate(maintenant);

/**
 * Fenêtre de préparation hors ligne (MOB-08, réponse 3 du chef) : la séance du jour ou jusqu'à sept
 * jours à l'avance, dans la limite de vingt préparations par enseignant, tenue par le serveur.
 */
export const FENETRE_PREPARATION_JOURS = 7;

// Le jour d'une séance, qu'elle vienne du tableau (`start`, un Date) ou d'une fiche (`date`, du texte)
const jourDe = (seance) => (seance?.start ? toLocalISODate(new Date(seance.start)) : String(seance?.date ?? '').slice(0, 10) || null);

// Deux dates d'école comparées à midi UTC : ni heure, ni changement d'heure ne s'en mêlent
const ecartEnJours = (jour, reference) => {
  const a = Date.parse(`${jour}T12:00:00Z`);
  const b = Date.parse(`${reference}T12:00:00Z`);
  return Number.isNaN(a) || Number.isNaN(b) ? null : Math.round((a - b) / 86_400_000);
};

/**
 * Une séance se prépare en ligne le jour même ou dans les sept jours qui viennent, si le serveur en a
 * donné le droit (`peut_appeler`) : la préparation elle-même relit les droits côté serveur.
 */
export const peutPreparerHorsLigne = (seance, maintenant = maintenantEcole()) => {
  if (!seance?.peutAppeler || seance.status === 'annule') return false;
  const jour = jourDe(seance);
  if (!jour) return false;
  const ecart = ecartEnJours(jour, toLocalISODate(maintenant));
  return ecart !== null && ecart >= 0 && ecart <= FENETRE_PREPARATION_JOURS;
};

/**
 * Raison lisible d'un refus (RI-31, RI-32) : une clé de traduction, jamais un code du serveur. Le
 * réseau manque, la séance n'est pas la sienne, ou ce n'est pas le jour ; sinon l'échec générique.
 */
export const raisonDuRefus = (erreur) => {
  if (erreur?.code === 'RESEAU') return 'reseau';
  if (erreur?.statut === 403) return 'droit';
  if (erreur?.statut === 404) return 'introuvable';
  if (erreur?.statut === 409) return 'moment';
  return 'echec';
};
