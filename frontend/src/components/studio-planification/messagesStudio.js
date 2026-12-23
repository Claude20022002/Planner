/**
 * Message de la barre d'état du studio (EDT-09 E2), pur. Une séance choisie et une case atteinte : le jour, les
 * heures et le verdict de la case (le dernier seulement quand le focus va vite : la barre ne garde qu'un texte).
 * Sinon : le résultat de la lecture, ou l'état d'erreur. Jamais « Chargement… » (question 10).
 */
import { formaterDate, nomDuJour } from './formats.js';

export const messageDeLaBarre = (t, langue, { lecture, semaine, choisie, caseAtteinte, verdicts, lent }) => {
  if (choisie && caseAtteinte) {
    const etat = verdicts?.get(`${caseAtteinte.date}|${caseAtteinte.ligne}`)?.verdict ?? (lent ? 'calcul' : null);
    if (etat) {
      return t('annonce.case', {
        jour: `${nomDuJour(caseAtteinte.date, langue)} ${formaterDate(caseAtteinte.date, langue, { day: 'numeric', month: 'long' })}`,
        heures: t('grille.heures', { debut: caseAtteinte.heure_debut, fin: caseAtteinte.heure_fin }),
        verdict: t(`verdict.${etat}`),
      });
    }
  }
  if (['pret', 'vide'].includes(lecture.etat)) return t('annonce.chargee', { date: formaterDate(semaine, langue), nombre: lecture.nombre });
  if (['erreur', 'introuvable', 'interdit'].includes(lecture.etat)) return t(`etats.${lecture.etat}`);
  return '';
};
