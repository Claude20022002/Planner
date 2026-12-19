/**
 * Calendrier de l'année : vacances, fériés, périodes d'examens.
 *
 * Chemin retenu :
 * 1. `GET /api/calendrier/annees` — année active et semestres (periodes S1/S2…) ;
 * 2. `GET /api/evenements?date_from=&date_to=` sur les bornes de l'année — vacances,
 *    fériés, examens, ramadan, stage, et les journées « autre » (invitation ou jour
 *    sans cours). Tous les authentifiés, evenementRoutes.js.
 *
 * `GET /api/evenements` n'est pas limité aux groupes : on ne garde un événement
 * d'une autre portée que si son identifiant est dans `/emplois-du-temps/moi`,
 * sur 62 jours autour d'aujourd'hui (la limite du serveur). Un événement de
 * portée « etablissement » reste, même hors de cette fenêtre. Réunions et
 * formations sont écartées. En attendant un filtre côté serveur.
 */
import { aujourdhui } from '../../../shared/dates.js';
import { toLocalISODate } from '../../../shared/session.js';
import { evenementsDeLEtudiant } from '../accueil/aVenir';
import { planner } from '../api/client';

/** Écart le plus large accepté par `/emplois-du-temps/moi` (strictement plus de 62 est refusé). */
const JOURS_MOI = 62;

/** Types utiles à l'étudiant pour le calendrier annuel. « autre » : invitation ou jour sans cours. */
export const TYPES_CALENDRIER = new Set(['vacances', 'ferie', 'examen', 'ramadan', 'stage', 'autre']);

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

const ajouterJours = (iso, jours) => {
  const [a, m, j] = iso.split('-').map(Number);
  return toLocalISODate(new Date(a, m - 1, j + jours));
};

/** Du et au : 31 jours de chaque côté, soit 62 jours d'écart, autour d'un jour AAAA-MM-JJ. */
export const fenetreMoi = (iso) => {
  const moitie = JOURS_MOI / 2;
  return { du: ajouterJours(iso, -moitie), au: ajouterJours(iso, moitie) };
};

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
  const { du, au } = fenetreMoi(aujourdhui());
  const [bruts, moi] = await Promise.all([
    planner('/evenements?date_from=' + encodeURIComponent(debut) + '&date_to=' + encodeURIComponent(fin)),
    planner(`/emplois-du-temps/moi?du=${encodeURIComponent(du)}&au=${encodeURIComponent(au)}`).catch(() => null),
  ]);
  const liste = Array.isArray(bruts) ? bruts : bruts?.data ?? [];
  const siens = moi && Array.isArray(moi.evenements) ? moi.evenements : null;
  const retenus = evenementsDeLEtudiant(liste, siens) ?? liste.filter((e) => e.portee === 'etablissement');
  return {
    ...organiserCalendrier(annee, retenus),
    chemin: 'calendrier/annees+evenements',
    aujourdhui: aujourdhui(),
    misAJour: new Date().toISOString(),
  };
};
