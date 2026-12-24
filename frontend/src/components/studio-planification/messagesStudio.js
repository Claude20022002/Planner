/**
 * Message de la barre d'état du studio (EDT-09 E2), pur. Une séance choisie et une case atteinte : le jour, les
 * heures et le verdict de la case (le dernier seulement quand le focus va vite : la barre ne garde qu'un texte).
 * Sinon : le résultat de la lecture, ou l'état d'erreur. Jamais « Chargement… » (question 10).
 */
import { formaterDate, nomDuJour } from './formats.js';

const champsDeLaCase = (t, langue, laCase, etat, prefixe = '') => ({
  jour: `${nomDuJour(laCase.date, langue)} ${formaterDate(laCase.date, langue, { day: 'numeric', month: 'long' })}`,
  heures: t(`${prefixe}grille.heures`, { debut: laCase.heure_debut, fin: laCase.heure_fin }),
  verdict: t(`${prefixe}verdict.${etat}`),
});

/** Titre du détail d'une case (`t` sans préfixe : clés complètes). */
export const titreDeLaCase = (t, langue, laCase, etat) =>
  t('studioPlanification.detail.titre', champsDeLaCase(t, langue, laCase, etat, 'studioPlanification.'));

/** `raisonCourte(verdict)` : la première raison du verdict et sa ressource, ajoutée au message de la case. */
export const messageDeLaBarre = (t, langue, { lecture, semaine, choisie, caseAtteinte, verdicts, lent, raisonCourte = () => '' }) => {
  if (choisie && caseAtteinte) {
    const verdict = verdicts?.get(`${caseAtteinte.date}|${caseAtteinte.ligne}`);
    const etat = verdict?.verdict ?? (lent ? 'calcul' : null);
    if (etat) {
      const raison = verdict ? raisonCourte(verdict) : '';
      return [t('annonce.case', champsDeLaCase(t, langue, caseAtteinte, etat)), raison].filter(Boolean).join(' · ');
    }
  }
  if (['pret', 'vide'].includes(lecture.etat)) return t('annonce.chargee', { date: formaterDate(semaine, langue), nombre: lecture.nombre });
  if (['erreur', 'introuvable', 'interdit'].includes(lecture.etat)) return t(`etats.${lecture.etat}`);
  return '';
};
