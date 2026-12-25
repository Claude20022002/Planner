/**
 * Valeur des heures placées et résumé court des indicateurs (EDT-09 E3b, A2, coordinateur, 24 déc., 1 h 37).
 * La barre d'état est la seule zone `role="status"` : après une pose, une annulation, un refaire ou un retrait,
 * elle dit le pas puis ce résumé (« Heures placées : 408 h sur 420 h. Conflits : 2. »), calculé sur les chiffres
 * d'après le pas. `t` est celui du préfixe `studioPlanification`.
 */
import { placeesSansObjet } from './indicateurs.js';

export const PAS = ['pose', 'annule', 'refait', 'retire'];

const heuresLues = (n, langue) => (n == null ? '' : new Intl.NumberFormat(langue, { maximumFractionDigits: 2 }).format(n));

/** Texte du chiffre « Heures placées » : sur les heures prévues, seul, ou sans objet en vue salle. */
export const valeurPlacees = (t, langue, chiffres, vue) => {
  if (placeesSansObjet(vue)) return t('indicateurs.placeesSalle');
  const p = chiffres?.seancesPlacees ?? {};
  const placees = heuresLues(p.heures_placees ?? 0, langue);
  // 0 heure prévue n'est pas un volume : « 3 h sur 0 h » ne se lit pas (correctif du 24 déc.)
  if (p.heures_prevues === 0) return t('indicateurs.placeesAucunPrevu', { placees });
  return p.heures_prevues != null
    ? t('indicateurs.placeesValeur', { placees, prevues: heuresLues(p.heures_prevues, langue) })
    : t('indicateurs.placeesSansPrevu', { placees });
};

export const resumeIndicateurs = (t, langue, chiffres, vue) => {
  if (!chiffres) return '';
  const conflits = String(chiffres.conflits);
  return placeesSansObjet(vue)
    ? t('indicateurs.resumeSalle', { conflits })
    : t('indicateurs.resume', { placees: valeurPlacees(t, langue, chiffres, vue), conflits });
};

/** Message de la barre d'état après un pas du lot, ou '' si `pas` n'en est pas un. */
export const messageDuPas = (t, langue, pas, chiffres, vue) => (PAS.includes(pas)
  ? [t(`glisser.${pas}`), resumeIndicateurs(t, langue, chiffres, vue)].filter(Boolean).join(' ')
  : '');
