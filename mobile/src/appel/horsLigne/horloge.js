// Rôle : horloge d'une saisie hors ligne (MOB-08) : l'instant serveur reçu avec la préparation, le
// temps écoulé depuis l'ancrage, et la mesure d'une coche. Règles pures, sans réseau ni stockage.
import { aujourdhui } from '../../../../shared/dates.js';

/**
 * Le serveur ne fait pas confiance à ces mesures, il les contrôle
 * (`backend/services/presences/repereHorsLigne.js`, `heuresValides`) : heure déclarée dans la journée
 * de la séance, jamais avant l'ancre, à moins de dix minutes de l'instant ancré. Rien ici ne prolonge
 * un droit : l'échéance est celle du repère signé, et la session celle du serveur.
 */

export const TOLERANCE_MS = 10 * 60_000;

/** Horloge monotone quand la plateforme en offre une : elle ne recule pas quand l'heure change. */
export const maintenantMonotone = () =>
  typeof globalThis.performance?.now === 'function' ? globalThis.performance.now() : Date.now();

/**
 * Horloge d'une préparation, à partir du verrou rendu par le serveur :
 * `{ serveur_le, repere_le, session_expire_le, expire_le }` (heures en millisecondes epoch).
 */
export const creerHorloge = (verrou, mur = Date.now(), monotone = maintenantMonotone()) => ({
  serveur: Number(verrou?.serveur_le) || 0,
  ancre: Number(verrou?.repere_le) || 0,
  fin: Math.min(Number(verrou?.session_expire_le) || 0, Number(verrou?.expire_le) || 0),
  mur,
  monotone,
});

/**
 * Temps écoulé depuis l'ancrage, à l'horloge monotone : c'est lui qui donne l'instant estimé, sinon
 * la comparaison avec l'heure déclarée ne dirait rien (une heure d'appareil fausse la suivrait). Si
 * l'horloge monotone a redémarré avec l'application (écart négatif), l'écart mural depuis l'ancrage
 * prend le relais ; `horlogeValide` a déjà refusé une heure murale revenue avant l'ancrage.
 */
export const ecoule = (horloge, mur = Date.now(), monotone = maintenantMonotone()) => {
  const monotoneEcoule = Math.floor(monotone - horloge.monotone);
  return monotoneEcoule >= 0 ? monotoneEcoule : Math.floor(mur - horloge.mur);
};

/** Instant serveur estimé à cette mesure. */
export const instantEstime = (horloge, mur = Date.now(), monotone = maintenantMonotone()) =>
  horloge.serveur + ecoule(horloge, mur, monotone);

/**
 * Vrai tant que la saisie est couverte : session encore ouverte, préparation pas échue, et horloge
 * de l'appareil qui n'a pas reculé avant l'ancrage. Fail closed : un verrou incomplet vaut échéance.
 */
export const horlogeValide = (horloge, mur = Date.now(), monotone = maintenantMonotone()) =>
  Boolean(horloge) &&
  horloge.fin > 0 &&
  mur >= horloge.mur &&
  horloge.serveur + Math.max(mur - horloge.mur, Math.floor(monotone - horloge.monotone)) < horloge.fin;

/**
 * Mesure d'une coche : `{ declare, ecoule }`, ou null si elle n'est pas couverte. `declare` est
 * l'heure de l'appareil, `ecoule` le temps écoulé depuis l'ancre ; le serveur compare les deux.
 */
export const mesurerSaisie = (horloge, jour, declare = Date.now(), monotone = maintenantMonotone()) => {
  if (!horlogeValide(horloge, declare, monotone)) return null;
  const estime = instantEstime(horloge, declare, monotone);
  if (aujourdhui(new Date(declare)) !== jour || aujourdhui(new Date(estime)) !== jour) return null;
  if (Math.abs(estime - declare) > TOLERANCE_MS || estime < horloge.ancre || declare < horloge.ancre) return null;
  return { declare, ecoule: estime - horloge.ancre };
};
