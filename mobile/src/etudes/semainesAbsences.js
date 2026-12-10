/**
 * Semaines des absences, à part de diagrammesAbsences.js.
 * absences.js en a besoin pour le cache, et diagrammesAbsences.js importe
 * le résumé depuis absences.js : ce module évite le cycle de require.
 */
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
