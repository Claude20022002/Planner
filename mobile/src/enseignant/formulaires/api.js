// Rôle : formulaires de l'enseignant à un groupe (MOB-23 lot 5) : sondages EC-9 d'une classe, création, clôture et statistiques.
import { planner } from '../../api/client';
import { SEUIL_ANONYMAT, SONDAGE, repartition, sondageOuvert, verifierSondage } from '../../../../shared/sondages.js';
import { toLocalISODate } from '../../../../shared/session.js';

export { SONDAGE, SEUIL_ANONYMAT };

const classe = (idCours, idGroupe) => `/classes/${encodeURIComponent(idCours)}/${encodeURIComponent(idGroupe)}/sondages`;

/** { actif, gere, sondages } : `actif` faux si l'école a fermé les sondages ; `gere` faux si la classe n'est pas la sienne. */
export const lireSondages = async (idCours, idGroupe) => {
  const r = await planner(classe(idCours, idGroupe));
  return { actif: r?.actif === true, gere: r?.gere === true, sondages: Array.isArray(r?.sondages) ? r.sondages : [] };
};

/** Même contrôle que le serveur et le site (règle S-3) : { motif } ou { sondage } nettoyé. */
export const verifier = (brouillon, jour = toLocalISODate()) => verifierSondage(brouillon, jour);

export const creerSondage = (idCours, idGroupe, sondage) => planner(classe(idCours, idGroupe), { method: 'POST', body: sondage });

export const clore = (idSondage) => planner(`/sondages/${encodeURIComponent(idSondage)}/cloture`, { method: 'POST' });

/**
 * Statistiques d'un sondage, telles que le serveur les permet : sous 3 réponses en ligne, la répartition
 * reste cachée (`visible` faux) ; le total des réponses et l'effectif s'affichent toujours.
 */
export const statistiques = (sondage, jour = toLocalISODate()) => {
  const parts = repartition(sondage?.choix ?? []);
  const visible = (sondage?.choix ?? []).every((c) => typeof c.total === 'number');
  return {
    ouvert: sondageOuvert(sondage ?? {}, jour),
    reponses: Number(sondage?.reponses ?? 0),
    effectif: Number(sondage?.effectif ?? 0),
    visible,
    choix: (sondage?.choix ?? []).map((c, i) => ({
      id_choix: c.id_choix,
      libelle: c.libelle,
      voix: visible ? c.total : null,
      part: parts ? parts[i] : null,
    })),
  };
};

/** Dates de fin proposées : aucune, dans 1, 3 ou 7 jours (la fin est incluse, règle S-4). */
export const FINS_PROPOSEES = [null, 1, 3, 7];

export const finDans = (jours, aujourdhui = new Date()) => {
  if (!jours) return null;
  const d = new Date(aujourdhui);
  d.setDate(d.getDate() + jours);
  return toLocalISODate(d);
};
