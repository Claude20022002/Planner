/**
 * Calendrier de l'année : vacances, fériés, périodes d'examens.
 *
 * Chemin retenu :
 * 1. `GET /api/calendrier/annees` — année active et semestres (periodes S1/S2…) ;
 * 2. `GET /api/evenements?date_from=&date_to=` sur les bornes de l'année — vacances,
 *    fériés, examens, ramadan, stage (tous les authentifiés, evenementRoutes.js).
 *
 * Les `evenements` de `/emplois-du-temps/moi` sont filtrés par groupes et bornés à
 * 62 jours : insuffisants pour l'année. `GET /api/evenements` n'est pas limité aux
 * groupes de l'étudiant : réunions et formations sont écartées, le reste est celui
 * que le serveur envoie. Aucune modification backend.
 */
import { aujourdhui } from '../../../shared/dates.js';
import { planner } from '../api/client';

/** Types utiles à l'étudiant pour le calendrier annuel. */
export const TYPES_CALENDRIER = new Set(['vacances', 'ferie', 'examen', 'ramadan', 'stage']);

export const normaliserEvenement = (e) => ({
  id: e.id_evenement ?? e.id,
  titre: e.titre || '',
  type: e.type_evenement || e.type || '',
  date_debut: String(e.date_debut || '').slice(0, 10),
  date_fin: String(e.date_fin || '').slice(0, 10),
  heure_debut: e.heure_debut ? String(e.heure_debut).slice(0, 5) : null,
  heure_fin: e.heure_fin ? String(e.heure_fin).slice(0, 5) : null,
  date_confirmee: e.date_confirmee !== false,
});

export const filtrerEvenementsCalendrier = (evenements) =>
  (evenements || [])
    .map(normaliserEvenement)
    .filter((e) => TYPES_CALENDRIER.has(e.type))
    .sort((a, b) => a.date_debut.localeCompare(b.date_debut) || a.titre.localeCompare(b.titre));

export const choisirAnneeActive = (annees) => {
  const liste = Array.isArray(annees) ? annees : [];
  return liste.find((a) => a.active) || liste[0] || null;
};

/**
 * Organise vacances / fériés / examens / autres + semestres de l'année.
 */
export const organiserCalendrier = (annee, evenements) => {
  const filtres = filtrerEvenementsCalendrier(evenements);
  const parType = (type) => filtres.filter((e) => e.type === type);
  const periodes = (annee?.periodes || []).map((p) => ({
    id: p.id_periode,
    code: p.code,
    libelle: p.libelle || p.code,
    date_debut: String(p.date_debut || '').slice(0, 10),
    date_fin: String(p.date_fin || '').slice(0, 10),
  }));
  return {
    annee: annee
      ? {
          id: annee.id_annee,
          libelle: annee.libelle,
          date_debut: String(annee.date_debut || '').slice(0, 10),
          date_fin: String(annee.date_fin || '').slice(0, 10),
          active: Boolean(annee.active),
        }
      : null,
    periodes,
    vacances: parType('vacances'),
    feries: parType('ferie'),
    periodesExamens: parType('examen'),
    autres: filtres.filter((e) => !['vacances', 'ferie', 'examen'].includes(e.type)),
    evenements: filtres,
  };
};

/** Charge le calendrier de l'année active (ou la plus récente). */
export const chargerCalendrierAnnee = async () => {
  const annees = await planner('/calendrier/annees');
  const annee = choisirAnneeActive(annees);
  if (!annee) {
    return {
      ...organiserCalendrier(null, []),
      chemin: 'calendrier/annees+evenements',
      misAJour: new Date().toISOString(),
    };
  }
  const debut = String(annee.date_debut).slice(0, 10);
  const fin = String(annee.date_fin).slice(0, 10);
  const bruts = await planner('/evenements?date_from=' + encodeURIComponent(debut) + '&date_to=' + encodeURIComponent(fin));
  const liste = Array.isArray(bruts) ? bruts : bruts?.data ?? [];
  return {
    ...organiserCalendrier(annee, liste),
    chemin: 'calendrier/annees+evenements',
    aujourdhui: aujourdhui(),
    misAJour: new Date().toISOString(),
  };
};
