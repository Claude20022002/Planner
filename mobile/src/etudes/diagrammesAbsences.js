/**
 * Diagrammes d'absences : taux de présence, matières, semaines.
 * Logique pure. Les séances hors fenêtre (100 présences) sont déjà écartées
 * par resumerAbsences : elles ne comptent ni au taux ni ici.
 * Pas de part justifiée : la route ne rend ni statut ni motif.
 */
import { resumerAbsences } from './absences';
import { lundiDe, semainesDesAbsences } from './semainesAbsences';

export { lundiDe, semainesDesAbsences };

const avecParts = (lignes) => {
  const max = lignes.reduce((m, l) => Math.max(m, l.nombre), 0);
  return lignes.map((l) => ({ ...l, part: max > 0 ? l.nombre / max : 0 }));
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
