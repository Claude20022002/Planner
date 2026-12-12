import { PREFIXE } from './rappels';

/**
 * Rappels avant un examen (A30 du plan mob-version-a.md, § 4.4 ; réponses de Whissy du 12 déc.) :
 * pour chaque examen publié de l'étudiant, trois jours avant à 18 h, le jour même à 7 h, et 1 h
 * avant le début. Le rappel de 7 h est omis s'il ne tombe pas plus d'1 h avant le début (examen à
 * 8 h) : celui d'1 h avant suffit. Un rappel passé, ou au-delà de la limite, n'est pas gardé.
 * Les heures suivent le modèle « mural » des séances (shared/dates.js) : l'heure de l'école.
 * Règles pures : aucune lecture, aucune notification ; les textes passent par `t`.
 */

export const JOURS_AVANT = 3;
export const HEURE_JOURS_AVANT = 18;
export const HEURE_MATIN = 7;
export const MINUTES_AVANT = 60;

const MINUTE_MS = 60 * 1000;

/** Début de l'examen (« 2026-12-17 », « 09:00:00 »), ou null s'il est illisible */
export const debutExamen = (examen) => {
  const [a, m, j] = String(examen?.date ?? '').split('-').map(Number);
  const [h, mi] = String(examen?.heure_debut ?? '').split(':').map(Number);
  if (![a, m, j, h, mi].every(Number.isFinite)) return null;
  return new Date(a, m - 1, j, h, mi);
};

/**
 * Rappels d'examen à programmer : [{ identifiant, date, moment, examen, debut }].
 * `moment` : 'jours' (trois jours avant), 'matin' (le jour même) ou 'heure' (1 h avant).
 */
export const rappelsExamens = (examens, { maintenant, limite }) =>
  examens
    .flatMap((examen) => {
      const debut = debutExamen(examen);
      if (!debut || examen.id == null) return [];
      const [a, m, j] = [debut.getFullYear(), debut.getMonth(), debut.getDate()];
      const heure = new Date(debut.getTime() - MINUTES_AVANT * MINUTE_MS);
      const matin = new Date(a, m, j, HEURE_MATIN, 0);
      return [
        { moment: 'jours', date: new Date(a, m, j - JOURS_AVANT, HEURE_JOURS_AVANT, 0) },
        ...(matin < heure ? [{ moment: 'matin', date: matin }] : []),
        { moment: 'heure', date: heure },
      ].map((r) => ({ ...r, identifiant: `${PREFIXE}examen-${examen.id}-${r.moment}`, examen, debut }));
    })
    .filter((r) => r.date > maintenant && r.date <= limite);

const PHRASES = { jours: 'a.rappel.examenJours', matin: 'a.rappel.examenAujourdhui', heure: 'a.rappel.examenHeure' };

/**
 * Contenu d'un rappel d'examen : « Examen : <titre> » en titre ; « Dans 3 jours, à 09:00 ·
 * salle A, salle B » en texte. Toucher le rappel ouvre Maintenant sur le jour de l'examen.
 */
export const contenuRappelExamen = (t, { moment, examen }) => {
  const heure = String(examen.heure_debut).slice(0, 5);
  return {
    title: t('a.rappel.examenTitre', { titre: examen.titre }),
    body: [t(PHRASES[moment], { heure }), (examen.salles ?? []).join(', ')].filter(Boolean).join(' · '),
    data: { lien: `/emploi-du-temps?date=${examen.date}` },
  };
};
