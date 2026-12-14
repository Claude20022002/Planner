// Rôle : fil des alertes (lot 13o) : annonces et alertes mêlées, triées de la plus récente à la plus ancienne, sans doublon d'une annonce, puis rangées en Nouvelles, Aujourd'hui, Hier, Cette semaine et Plus tôt.
import { apparenceDe } from './apparence';
import { JOURS_SEMAINE, ecartJours } from './dates';
import { alertesAMontrer } from './liste';

export const SECTIONS = ['nouvelles', 'aujourdhui', 'hier', 'semaine', 'plusTot'];

const dateDe = (valeur) => {
  if (!valeur) return null;
  const d = valeur instanceof Date ? valeur : new Date(valeur);
  return Number.isNaN(d.getTime()) ? null : d;
};

/** Le début du texte d'une annonce, sur une ligne ; l'écran le coupe à trois lignes. */
const apercu = (corps) => String(corps ?? '').replace(/\s+/g, ' ').trim().slice(0, 280);

/** La plus récente d'abord ; une date illisible va à la fin. */
const parDate = (a, b) => (b.date?.getTime() ?? -Infinity) - (a.date?.getTime() ?? -Infinity);

/** Les lignes du fil, chacune avec son apparence (logo du module, pastille). */
export const elementsDuFil = (alertes, annonces) => {
  const deAlertes = alertesAMontrer(alertes)
    .filter((a) => a && a.id_notification != null)
    .map((a) => ({
      cle: `alerte-${a.id_notification}`,
      genre: 'alerte',
      id: a.id_notification,
      titre: a.titre ?? '',
      texte: a.message ?? '',
      date: dateDe(a.date_envoi ?? a.createdAt ?? a.date_creation),
      lue: Boolean(a.lue),
      lien: a.lien ?? null,
      type: a.type_notification ?? 'info',
    }));
  const deAnnonces = (Array.isArray(annonces) ? annonces : [])
    .filter((a) => a && a.id != null)
    .map((a) => ({
      cle: `annonce-${a.id}`,
      genre: 'annonce',
      id: a.id,
      titre: a.titre ?? '',
      texte: apercu(a.corps),
      date: dateDe(a.date),
      lue: Boolean(a.lu_le),
      lien: `/annonces/${a.id}`,
      type: 'info',
    }));
  return [...deAlertes, ...deAnnonces].map((e) => ({ ...e, apparence: apparenceDe(e) })).sort(parDate);
};

const sectionDe = (element, maintenant) => {
  if (!element.lue) return 'nouvelles';
  if (!element.date) return 'plusTot';
  const jours = ecartJours(element.date, maintenant);
  if (jours <= 0) return 'aujourdhui';
  if (jours === 1) return 'hier';
  return jours <= JOURS_SEMAINE ? 'semaine' : 'plusTot';
};

/**
 * `[{ cle, data }]`, sections non vides dans l'ordre de SECTIONS ; l'ordre par date est gardé dedans.
 * `rangees` (cle → section) fige la section d'une ligne touchée jusqu'au prochain chargement (question 4).
 */
export const sectionsDuFil = (elements, maintenant, rangees = null) => {
  const parSection = new Map(SECTIONS.map((cle) => [cle, []]));
  for (const e of elements) parSection.get(rangees?.get(e.cle) ?? sectionDe(e, maintenant)).push(e);
  return SECTIONS.filter((cle) => parSection.get(cle).length).map((cle) => ({ cle, data: parSection.get(cle) }));
};

/** La section de chaque ligne au chargement, pour la figer. */
export const figerSections = (elements, maintenant) => new Map(elements.map((e) => [e.cle, sectionDe(e, maintenant)]));
