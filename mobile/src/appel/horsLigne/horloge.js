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
export const creerHorloge = (verrou, mur = Date.now(), monotone = maintenantMonotone(), rompu = false) => ({
  serveur: Number(verrou?.serveur_le) || 0,
  ancre: Number(verrou?.repere_le) || 0,
  fin: Math.min(Number(verrou?.session_expire_le) || 0, Number(verrou?.expire_le) || 0),
  mur,
  monotone,
  rompu: Boolean(rompu),
});

/**
 * Vrai quand l'horloge monotone ne peut plus servir de référence : elle a redémarré avec
 * l'application (écart négatif) ou le repère a déjà été marqué rompu et gardé dans le coffre.
 */
export const ruptureMonotone = (horloge, monotone = maintenantMonotone()) =>
  Boolean(horloge?.rompu) || Math.floor(monotone - (horloge?.monotone ?? monotone)) < 0;

/**
 * Temps écoulé depuis l'ancrage. Normalement l'horloge monotone, qui ne suit pas une heure murale
 * fausse. Après un redémarrage (ou un repère déjà rompu), l'écart mural prend le relais : la mesure
 * qui en sort est alors marquée provisoire par `mesurerSaisie`.
 */
export const ecoule = (horloge, mur = Date.now(), monotone = maintenantMonotone()) => {
  if (ruptureMonotone(horloge, monotone)) return Math.floor(mur - horloge.mur);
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
export const horlogeValide = (horloge, mur = Date.now(), monotone = maintenantMonotone()) => {
  if (!horloge || !(horloge.fin > 0) || mur < horloge.mur) return false;
  const ecart = ruptureMonotone(horloge, monotone)
    ? Math.floor(mur - horloge.mur)
    : Math.max(mur - horloge.mur, Math.floor(monotone - horloge.monotone));
  return horloge.serveur + ecart < horloge.fin;
};

/**
 * Mesure d'une coche : `{ declare, ecoule }`, ou `${provisoire: true}` en plus si l'horloge monotone
 * a redémarré et que seul l'écart mural a pu être mesuré. Le serveur compare les deux et relit les
 * droits avant l'envoi d'un lot provisoire.
 */
export const mesurerSaisie = (horloge, jour, declare = Date.now(), monotone = maintenantMonotone()) => {
  if (!horlogeValide(horloge, declare, monotone)) return null;
  const estime = instantEstime(horloge, declare, monotone);
  if (aujourdhui(new Date(declare)) !== jour || aujourdhui(new Date(estime)) !== jour) return null;
  if (Math.abs(estime - declare) > TOLERANCE_MS || estime < horloge.ancre || declare < horloge.ancre) return null;
  const mesure = { declare, ecoule: estime - horloge.ancre };
  return ruptureMonotone(horloge, monotone) ? { ...mesure, provisoire: true } : mesure;
};
