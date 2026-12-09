/**
 * Préchargement des semaines (MOB-06) : une requête de 28 jours découpée aux clés
 * `semaine.AAAA-MM-JJ` déjà lues par l'écran Semaine. Échec silencieux ; rien sans session ;
 * le cache est effacé à la déconnexion (viderCache).
 */
import { toLocalISODate } from '../../../shared/session.js';
import { maintenantEcole } from '../../../shared/dates.js';
import { sessionOuverte } from '../api/client';
import { chargerSeances } from '../api/donnees';
import { ecrireCache } from '../cache';

/** Semaine précédente + courante + deux suivantes. */
export const JOURS_PRECHARGEMENT = 28;

/** Au retour au premier plan : ne pas relancer avant ce délai. */
export const DELAI_REPRISE_MS = 15 * 60 * 1000;

export const lundiDe = (date) => {
  const d = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  d.setDate(d.getDate() - ((d.getDay() + 6) % 7));
  return d;
};

const ajouterJours = (date, n) => {
  const d = new Date(date);
  d.setDate(d.getDate() + n);
  return d;
};

/** Fenêtre d'une requête : du lundi de la semaine précédente, 28 jours. */
export const fenetrePrechargement = (maintenant = maintenantEcole()) => {
  const du = ajouterJours(lundiDe(maintenant), -7);
  const au = ajouterJours(du, JOURS_PRECHARGEMENT - 1);
  return { du, au };
};

export const cleSemaine = (lundi) => `semaine.${toLocalISODate(lundi)}`;

const dateDe = (valeur) => String(valeur ?? '').slice(0, 10);

/** Une semaine = lundi → samedi, comme `semaine.jsx`. */
export const decouperParSemaine = ({ seances = [], evenements = [], examens = [] }, du) => {
  const lots = [];
  for (let i = 0; i < JOURS_PRECHARGEMENT / 7; i += 1) {
    const lundi = ajouterJours(du, i * 7);
    const fin = ajouterJours(lundi, 5);
    const debutIso = toLocalISODate(lundi);
    const finIso = toLocalISODate(fin);
    const seanceDans = (s) => {
      const iso = dateDe(s.date);
      return iso >= debutIso && iso <= finIso;
    };
    const examenDans = (x) => {
      const iso = dateDe(x.date);
      return iso >= debutIso && iso <= finIso;
    };
    // Événement multi-jours : toute intersection avec la semaine
    const evenementDans = (e) => dateDe(e.date_debut) <= finIso && dateDe(e.date_fin) >= debutIso;
    lots.push({
      cle: cleSemaine(lundi),
      donnees: {
        seances: seances.filter(seanceDans),
        evenements: evenements.filter(evenementDans),
        examens: examens.filter(examenDans),
      },
    });
  }
  return lots;
};

let dernierPrechargement = 0;
let enCours = null;

/**
 * Demande 28 jours, écrit une clé par semaine. Sans session ou en échec : n'affiche rien
 * à l'écran. `forcer` ignore le délai de reprise (premier affichage des onglets).
 */
export const prechargerSemaines = async ({ forcer = false, maintenant = maintenantEcole() } = {}) => {
  if (!sessionOuverte()) return { ok: false, raison: 'sans-session' };
  if (!forcer && dernierPrechargement && Date.now() - dernierPrechargement < DELAI_REPRISE_MS) {
    return { ok: false, raison: 'trop-tot' };
  }
  if (enCours) return enCours;

  enCours = (async () => {
    try {
      const { du, au } = fenetrePrechargement(maintenant);
      const donnees = await chargerSeances(du, au);
      // Déconnexion pendant la requête : ne pas réécrire après viderCache
      if (!sessionOuverte()) return { ok: false, raison: 'session-fermee' };
      const lots = decouperParSemaine(donnees, du);
      const instant = new Date();
      await Promise.all(lots.map(({ cle, donnees: lot }) => ecrireCache(cle, lot, instant)));
      dernierPrechargement = Date.now();
      return { ok: true, cles: lots.map((l) => l.cle) };
    } catch {
      return { ok: false, raison: 'echec' };
    } finally {
      enCours = null;
    }
  })();

  return enCours;
};

/** Remet l'horloge interne (tests). */
export const reinitialiserPrechargement = () => {
  dernierPrechargement = 0;
  enCours = null;
};
