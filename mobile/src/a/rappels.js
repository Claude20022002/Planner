import { toLocalISODate } from '../../../shared/session.js';
import { lieuSeance } from './fil';

/**
 * Rappel avant chaque cours (A27 du plan mob-version-a.md, § 4.4 ; réponses de Whissy du 12 déc.) :
 * éteint par défaut ; délai de 5, 10 ou 15 min, 10 par défaut ; les séances des 7 prochains jours.
 * Une séance annulée ou à reprogrammer n'a pas de rappel, ni un rappel déjà passé.
 * Règles pures : aucune lecture, aucune notification ; les textes passent par `t`.
 */

export const DELAIS = [5, 10, 15];
// `examens` : rappels avant un examen (A30, rappelsExamen.js), éteints par défaut eux aussi
export const REGLAGE_DEFAUT = { actif: false, delai: 10, examens: false };
export const HORIZON_JOURS = 7;
// Sous la limite d'iOS (64 notifications en attente par application)
export const RAPPELS_MAX = 60;
// Les rappels de A se reconnaissent à leur identifiant : on n'annule jamais une autre notification
export const PREFIXE = 'a-rappel-';

const SANS_COURS = new Set(['annule', 'a_reprogrammer']);
const MINUTE_MS = 60 * 1000;
const JOUR_MS = 24 * 60 * MINUTE_MS;

/** Réglage lu sur le téléphone, ramené à des valeurs connues */
export const reglageValide = (lu) => ({
  actif: lu?.actif === true,
  delai: DELAIS.includes(lu?.delai) ? lu.delai : REGLAGE_DEFAUT.delai,
  examens: lu?.examens === true,
});

/** Rappels à programmer : [{ identifiant, date, seance }], du plus proche au plus lointain */
export const rappelsAProgrammer = (seances, { delai, maintenant }) => {
  const limite = maintenant.getTime() + HORIZON_JOURS * JOUR_MS;
  return seances
    .filter((s) => s.start instanceof Date && !SANS_COURS.has(s.status) && s.id != null)
    .map((s) => ({ identifiant: `${PREFIXE}${s.id}`, date: new Date(s.start.getTime() - delai * MINUTE_MS), seance: s }))
    .filter((r) => r.date > maintenant && r.seance.start.getTime() <= limite)
    .sort((a, b) => a.date - b.date)
    .slice(0, RAPPELS_MAX);
};

/**
 * Contenu d'un rappel : le cours en titre ; « Dans 10 min · salle G-S01 · bâtiment Gandhi » en
 * texte. Toucher le rappel ouvre Maintenant sur le jour de la séance (lien d'alerte d'emploi du
 * temps, alertes/liens.js).
 */
export const contenuRappel = (t, { seance }, delai) => ({
  title: seance.course,
  body: [t('a.rappel.dans', { minutes: delai }), lieuSeance(t, seance)].filter(Boolean).join(' · '),
  data: { lien: `/emploi-du-temps?date=${toLocalISODate(seance.start)}` },
});
