/**
 * Raisons d'un verdict dans la langue de l'écran (EDT-09 E2, pas 5) : la fonction rend, pour un verdict
 * « possible_mais » ou « impossible », ses raisons (libellé, solution, ressource) ; pour les autres, aucune.
 * La même fonction sert à la bulle, au détail et à la barre d'état : un seul texte partout (RI-38). L'objet rendu garde
 * son identité tant que la séance choisie et la langue ne changent pas : les cases mémorisées n'en dépendent qu'ainsi.
 */
import { useCallback, useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { raisonCourte, raisonsDe } from './raisons.js';

const AVEC_RAISONS = ['possible_mais', 'impossible'];

export default function useRaisons({ donnees, choisie }) {
  const { t, i18n } = useTranslation();
  const raisons = useCallback((verdict) => (verdict && choisie && donnees && AVEC_RAISONS.includes(verdict.verdict)
    ? raisonsDe(verdict.violations, { t, existe: (cle) => i18n.exists(cle), seance: choisie, jeu: donnees.jeu, libelles: donnees.libelles })
    : []), [t, i18n, choisie, donnees]);
  const formater = useCallback((raison, ressource) => t('studioPlanification.detail.raison', { raison, ressource }), [t]);
  const courte = useCallback((verdict) => raisonCourte(raisons(verdict), formater), [raisons, formater]);
  return useMemo(() => ({ raisons, courte, formater, t }), [raisons, courte, formater, t]);
}
