/**
 * Diagrammes d'absences : taux de présence, matières, semaines.
 * Logique pure. Les séances hors fenêtre (100 présences) sont déjà écartées
 * par resumerAbsences : elles ne comptent ni au taux ni ici.
 * Pas de part justifiée : la route ne rend ni statut ni motif.
 */
import { resumerAbsences } from './absences';

const MS_JOUR = 86400000;

const jourUtc = (valeur) => {
  const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(String(valeur ?? '').slice(0, 10));
  if (!m) return null;
  return Date.UTC(Number(m[1]), Number(m[2]) - 1, Number(m[3]));
};

const isoDe = (ms) => new Date(ms).toISOString().slice(0, 10);

/**
 * Lundi de la semaine civile (lundi → dimanche), ou null.
 * Même règle que semaineDe (shared/presenceStage.js).
 */
export const lundiDe = (iso) => {
  const ms = jourUtc(iso);
  if (ms == null) return null;
  const recul = (new Date(ms).getUTCDay() + 6) % 7;
  return isoDe(ms - recul * MS_JOUR);
};

const plusJours = (iso, n) => {
  const ms = jourUtc(iso);
  return ms == null ? null : isoDe(ms + n * MS_JOUR);
};

const avecParts = (lignes) => {
  const max = lignes.reduce((m, l) => Math.max(m, l.nombre), 0);
  return lignes.map((l) => ({ ...l, part: max > 0 ? l.nombre / max : 0 }));
};

/**
 * Absences regroupées par semaine de la date de séance.
 * Les semaines vides entre la première et la dernière sont à zéro.
 * Une séance sans date est comptée à part, en fin de liste.
 */
export const semainesDesAbsences = (absences) => {
  const comptes = new Map();
  let inconnues = 0;
  for (const seance of absences || []) {
    const lundi = lundiDe(seance?.date);
    if (!lundi) {
      inconnues += 1;
      continue;
    }
    comptes.set(lundi, (comptes.get(lundi) || 0) + 1);
  }
  const cles = [...comptes.keys()].sort();
  const series = [];
  if (cles.length) {
    let curseur = cles[0];
    const fin = cles[cles.length - 1];
    while (curseur && curseur <= fin) {
      series.push({ debut: curseur, nombre: comptes.get(curseur) || 0 });
      curseur = plusJours(curseur, 7);
    }
  }
  if (inconnues) series.push({ debut: null, nombre: inconnues });
  return series;
};

const matieresDe = (resume) => (resume?.parCours || []).map((c) => ({
  nom: c.nom || '',
  code: c.code || '',
  nombre: c.nombre ?? 0,
}));

/**
 * Présents / séances terminées connues. null s'il n'y a aucune séance connue.
 * Le champ resume.taux reste le taux d'absence : il n'est pas relu ici.
 */
export const tauxDePresence = (resume) => {
  const terminees = Number(resume?.totalTerminees) || 0;
  if (!terminees) return null;
  const presents = Array.isArray(resume?.presents)
    ? resume.presents.length
    : Math.max(0, terminees - (Number(resume?.totalAbsences) || 0));
  return Math.min(1, Math.max(0, presents / terminees));
};

/** Pourcentage entier affiché, ou null. La barre utilise ce même chiffre. */
export const chiffreDuTaux = (taux) => (taux == null ? null : Math.round(taux * 100));

/**
 * Semaines du résumé complet (liste `absences`) ou du cache (`semaines` :
 * début et nombre). Un ancien cache sans ce champ n'en dessine pas.
 */
const semainesDuResume = (resume) => {
  if (Array.isArray(resume?.absences)) return semainesDesAbsences(resume.absences);
  if (!Array.isArray(resume?.semaines)) return [];
  return resume.semaines.map((s) => ({
    debut: s?.debut ?? null,
    nombre: Number(s?.nombre) || 0,
  }));
};

/** Depuis un résumé complet ou le cache (totaux, semaines, sans les séances). */
export const diagrammesDepuisResume = (resume) => {
  const taux = tauxDePresence(resume);
  const chiffre = chiffreDuTaux(taux);
  return {
    taux,
    chiffre,
    part: chiffre == null ? 0 : chiffre / 100,
    terminees: Number(resume?.totalTerminees) || 0,
    matieres: avecParts(matieresDe(resume)),
    semaines: avecParts(semainesDuResume(resume)),
  };
};

/** Séances et présences déjà chargées. La fenêtre des 100 est celle du résumé. */
export const diagrammesAbsences = (seances, presences, maintenant) => (
  diagrammesDepuisResume(resumerAbsences(seances, presences, maintenant))
);
