import { DEVOIRS_ACTIFS } from '../../../shared/fonctions.js';
import { byStart, toLocalISODate } from '../../../shared/session.js';
import { decalerJours } from './jours';

/**
 * Carte du moment de l'étudiant (version A, question 4) : une seule chose à faire maintenant,
 * choisie dans cet ordre :
 *  (a) le cours en cours, avec les minutes qui restent et la part écoulée (A1) ;
 *  (b) le prochain cours du jour, en minutes s'il commence dans moins de 60 min, sinon à son heure ;
 *  (c) un devoir à rendre dans les 48 h, seulement si les devoirs sont ouverts (shared/fonctions.js) ;
 *  (d) les nouveautés non lues (annonces et alertes), la plus récente en tête ;
 *  (e) sinon le prochain jour de cours (« demain » s'il l'est, A4), en disant s'il y a eu cours
 *      aujourd'hui ; ou rien.
 * Règle pure. Les séances et `maintenant` suivent le modèle « mural » de shared/dates.js
 * (maintenantEcole()) ; la date limite d'un devoir est un instant réel, comparé à `instant`.
 * Une séance annulée, ou reportée à une date encore inconnue, n'est jamais proposée.
 */

export const SEUIL_MINUTES = 60;
export const SEUIL_DEVOIR_HEURES = 48;

const MINUTE_MS = 60 * 1000;
const HEURE_MS = 60 * MINUTE_MS;

const aLieu = (s) => Boolean(s?.start && s?.end) && !['annule', 'a_reprogrammer'].includes(s.status);

/** Devoir ouvert, pas encore rendu, dont la limite tombe dans les 48 h : le plus proche d'abord */
const devoirUrgent = (devoirs, instant) => {
  const maintenant = new Date(instant).getTime();
  return devoirs
    .filter((d) => d && !d.rendu && d.ouvert !== false)
    .map((d) => ({ devoir: d, reste: Date.parse(d.date_limite) - maintenant }))
    .filter(({ reste }) => Number.isFinite(reste) && reste > 0 && reste <= SEUIL_DEVOIR_HEURES * HEURE_MS)
    .sort((x, y) => x.reste - y.reste)[0];
};

/**
 * @param {object} p
 * @param {Array} p.seances - séances normalisées (api/donnees.js, versSeance), aujourd'hui et les jours suivants
 * @param {Array} [p.devoirs] - [{ id, titre, date_limite, ouvert, rendu }]
 * @param {Array} [p.nouveautes] - annonces et alertes non lues, la plus récente en tête
 * @param {Date} p.maintenant - l'heure de l'école, modèle mural (maintenantEcole())
 * @param {Date} [p.instant] - l'instant réel, pour les devoirs (par défaut, maintenant)
 * @param {boolean} [p.devoirsActifs] - les devoirs sont-ils ouverts dans Planner
 * @returns {{ type: 'enCours'|'prochain'|'devoir'|'nouveautes'|'prochainJour'|'rien' } & object}
 */
export const momentEtudiant = ({ seances = [], devoirs = [], nouveautes = [], maintenant, instant = maintenant, devoirsActifs = DEVOIRS_ACTIFS }) => {
  const jour = toLocalISODate(maintenant);
  const valables = seances.filter(aLieu).sort(byStart);

  const enCours = valables.find((s) => s.start <= maintenant && s.end > maintenant);
  if (enCours) {
    const duree = enCours.end - enCours.start;
    const reste = Math.ceil((enCours.end - maintenant) / MINUTE_MS);
    return { type: 'enCours', seance: enCours, reste, progression: Math.min(1, Math.max(0, (maintenant - enCours.start) / duree)) };
  }

  const prochain = valables.find((s) => s.date === jour && s.start > maintenant);
  if (prochain) {
    const minutes = Math.ceil((prochain.start - maintenant) / MINUTE_MS);
    return { type: 'prochain', seance: prochain, minutes, proche: minutes < SEUIL_MINUTES };
  }

  const urgent = devoirsActifs ? devoirUrgent(devoirs, instant) : null;
  if (urgent) return { type: 'devoir', devoir: urgent.devoir, heures: Math.ceil(urgent.reste / HEURE_MS) };

  if (nouveautes.length) return { type: 'nouveautes', nombre: nouveautes.length, derniere: nouveautes[0] };

  const suivante = valables.find((s) => s.date > jour);
  if (!suivante) return { type: 'rien' };
  const coursAujourdhui = valables.some((x) => x.date === jour);
  return { type: 'prochainJour', seance: suivante, date: suivante.date, demain: suivante.date === decalerJours(jour, 1), coursAujourdhui };
};
