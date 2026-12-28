// Rôle : appels serveur de Mon service (MOB-23, lot 2) : services proposés et réponse, charge de l'année, déclarations de disponibilité, créneaux, années, absence sur une période.
import { planner } from '../../api/client';

const listeDe = (valeur) => (Array.isArray(valeur) ? valeur : []);

/** Les services de l'enseignant connecté, les plus récents d'abord. */
export const chargerServices = async () => listeDe(await planner('/services/mes-services'));

/** Accepter ou refuser un service proposé ; `motif` exigé au refus (le serveur répond 400 sinon). */
export const repondreService = (idEnseignement, statut, motif) =>
  planner(`/services/${encodeURIComponent(idEnseignement)}/reponse`, {
    method: 'PATCH',
    body: { statut, ...(statut === 'refuse' ? { motif } : {}) },
  });

/** Charge de l'année : { annee, heures_acceptees, heures_proposees, service_du }. Illisible : null, l'encart se tait (comme le site). */
export const chargerCharge = (idEnseignant) => planner(`/enseignants/${encodeURIComponent(idEnseignant)}/charge`).catch(() => null);

/** Les déclarations de l'enseignant connecté, avec leur créneau. Le téléphone n'appelle que l'identifiant du compte. */
export const chargerDeclarations = async (idEnseignant) => listeDe(await planner(`/disponibilites/enseignant/${encodeURIComponent(idEnseignant)}`));

/** Toutes les pages des créneaux (le serveur pagine, 100 au plus par page). */
export const chargerCreneaux = async () => {
  const tous = [];
  for (let page = 1; page < 50; page += 1) {
    const reponse = await planner(`/creneaux?page=${page}&limit=100`);
    tous.push(...listeDe(reponse?.data ?? reponse));
    if (!reponse?.pagination?.hasNext) break;
  }
  return tous;
};

export const chargerAnnees = async () => listeDe(await planner('/calendrier/annees'));

/** Plusieurs créneaux en un envoi, tout ou rien : { creees, deja, contraires }. Le serveur impose l'enseignant de la session. */
export const declarerCreneaux = (corps) => planner('/disponibilites/lot', { method: 'POST', body: corps });

export const supprimerDeclaration = (idDisponibilite) => planner(`/disponibilites/${encodeURIComponent(idDisponibilite)}`, { method: 'DELETE' });

/** Absence sur une période : tous les créneaux bloqués, la scolarité prévenue. Réponse 201 : { absence, seances }. */
export const declarerAbsencePeriode = ({ date_debut, date_fin, motif }) =>
  planner('/imprevus/absences', { method: 'POST', body: { date_debut, date_fin, motif } });
