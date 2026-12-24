// Rôle : appels serveur des actions d'une séance (MOB-16, lot 1b) : déclarer une absence, lire les créneaux libres d'un report, envoyer une demande de report, lire les demandes de l'enseignant.
import { planner } from '../../api/client';

/** Une demande bloque une nouvelle demande sur la même séance tant qu'elle est dans l'un de ces états (backend/controllers/demandeReportController.js). */
export const STATUTS_REPORT_EN_COURS = ['en_attente', 'a_confirmer', 'a_reprogrammer'];

/** Dernière demande de report d'une séance : le serveur renvoie la liste la plus récente d'abord. */
export const demandeDeLaSeance = (demandes, idAffectation) =>
  (Array.isArray(demandes) ? demandes : []).find((d) => String(d?.id_affectation) === String(idAffectation)) ?? null;

/**
 * Absence de l'enseignant connecté pour la journée `date` (AAAA-MM-JJ) : le serveur bloque tous
 * ses créneaux ce jour-là et prévient la scolarité. Réponse 201 : { absence, seances }.
 */
export const declarerAbsence = (date, motif) =>
  planner('/imprevus/absences', { method: 'POST', body: { date_debut: date, date_fin: date, motif } });

/** Créneaux et salles libres pour reporter la séance à `date` : { date, propositions, refus, dates_proches }. */
export const propositionsReport = (idAffectation, date) =>
  planner('/demandes-report/propositions', { method: 'POST', body: { id_affectation: idAffectation, date } });

/** Envoie la demande de report ; le serveur retient le créneau choisi s'il est libre, sinon refuse (422). */
export const envoyerDemandeReport = ({ idAffectation, date, idCreneau, motif }) =>
  planner('/demandes-report', {
    method: 'POST',
    body: { id_affectation: idAffectation, nouvelle_date: date, ...(idCreneau != null ? { id_creneau_nouveau: idCreneau } : {}), motif },
  });

/** Demandes de report de l'enseignant, les plus récentes d'abord (un enseignant ne lit que les siennes). */
export const chargerDemandesReport = async (idEnseignant) => {
  const liste = await planner(`/demandes-report/enseignant/${encodeURIComponent(idEnseignant)}`);
  return Array.isArray(liste) ? liste : [];
};
