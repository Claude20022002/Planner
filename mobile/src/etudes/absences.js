/**
 * Absences de l'étudiant : croise les séances publiées (`chargerSeances`) et
 * `GET /api/presences/miennes`. Absence = séance non annulée, terminée, sans présence
 * (Q30). Une séance annulée, à reprogrammer ou à venir n'est jamais une absence.
 */
import { maintenantEcole } from '../../../shared/dates.js';
import { toLocalISODate } from '../../../shared/session.js';
import { planner } from '../api/client';
import { chargerSeances } from '../api/donnees';

/** Borne du serveur pour `/emplois-du-temps/moi` (monEmploiDuTemps.js). */
export const JOURS_MAX_EDT = 62;

const STATUTS_SANS_ABSENCE = new Set(['annule', 'a_reprogrammer']);

const ajouterJours = (date, n) => {
  const d = new Date(date);
  d.setDate(d.getDate() + n);
  return d;
};

/** Présences enregistrées de l'étudiant : [{ id_affectation, marque_le }]. */
export const chargerPresencesMiennes = async () => {
  const reponse = await planner('/presences/miennes');
  return Array.isArray(reponse) ? reponse : reponse?.data ?? [];
};

/** Fenêtres de au plus 62 jours entre deux dates inclusives. */
export const fenetresEdt = (du, au) => {
  const debut = new Date(du.getFullYear(), du.getMonth(), du.getDate());
  const fin = new Date(au.getFullYear(), au.getMonth(), au.getDate());
  if (fin < debut) return [];
  const lots = [];
  let curseur = debut;
  while (curseur <= fin) {
    // -1 : écart calendaire ≤ 61 j, sous la borne serveur même avec un changement d'heure
    const bout = ajouterJours(curseur, JOURS_MAX_EDT - 1);
    const tranche = bout > fin ? fin : bout;
    lots.push({ du: curseur, au: tranche });
    curseur = ajouterJours(tranche, 1);
  }
  return lots;
};

/** Séances publiées sur [du, au], en plusieurs requêtes si besoin. */
export const chargerSeancesSurPeriode = async (du, au) => {
  const lots = await Promise.all(fenetresEdt(du, au).map(({ du: a, au: b }) => chargerSeances(a, b)));
  const parId = new Map();
  for (const lot of lots) {
    for (const seance of lot.seances || []) parId.set(seance.id, seance);
  }
  return [...parId.values()];
};

/**
 * Une absence : séance terminée (fin < maintenant), qui a bien eu lieu, sans présence.
 * `presences` = liste d'id_affectation ou d'objets { id_affectation }.
 */
export const estAbsence = (seance, presences, maintenant = maintenantEcole()) => {
  if (!seance || STATUTS_SANS_ABSENCE.has(seance.status)) return false;
  if (!seance.end || seance.end > maintenant) return false;
  const ids = presences instanceof Set
    ? presences
    : new Set((presences || []).map((p) => (typeof p === 'object' ? p.id_affectation : p)));
  return !ids.has(seance.id);
};

const cleMois = (seance) => String(seance.date || '').slice(0, 7);

const cleCours = (seance) => seance.courseCode || seance.course || String(seance.id);

/**
 * Résume absences et taux à partir de séances déjà chargées et des présences.
 */
export const resumerAbsences = (seances, presences, maintenant = maintenantEcole()) => {
  const ids = new Set((presences || []).map((p) => (typeof p === 'object' ? p.id_affectation : p)));
  const terminees = (seances || []).filter(
    (s) => s?.end && s.end <= maintenant && !STATUTS_SANS_ABSENCE.has(s.status)
  );
  const absences = terminees.filter((s) => !ids.has(s.id));
  const presents = terminees.filter((s) => ids.has(s.id));

  const parCours = new Map();
  const parMois = new Map();
  for (const s of absences) {
    const cours = cleCours(s);
    const mois = cleMois(s) || 'inconnu';
    if (!parCours.has(cours)) {
      parCours.set(cours, {
        code: s.courseCode || '',
        nom: s.course || '',
        absences: [],
      });
    }
    parCours.get(cours).absences.push(s);
    if (!parMois.has(mois)) parMois.set(mois, []);
    parMois.get(mois).push(s);
  }

  const totalTerminees = terminees.length;
  return {
    absences,
    terminees,
    presents,
    parCours: [...parCours.values()].map((c) => ({
      ...c,
      nombre: c.absences.length,
    })),
    parMois: [...parMois.entries()]
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([mois, liste]) => ({ mois, absences: liste, nombre: liste.length })),
    taux: totalTerminees ? absences.length / totalTerminees : null,
    totalAbsences: absences.length,
    totalTerminees,
  };
};

/**
 * Charge absences sur une période (défaut : 62 jours avant aujourd'hui à aujourd'hui).
 * Heure de l'école pour « terminée », jamais le fuseau du téléphone.
 */
export const chargerAbsences = async ({
  du,
  au,
  maintenant = maintenantEcole(),
} = {}) => {
  const fin = au ?? maintenant;
  const debut = du ?? ajouterJours(new Date(fin.getFullYear(), fin.getMonth(), fin.getDate()), -(JOURS_MAX_EDT));
  const [presences, seances] = await Promise.all([
    chargerPresencesMiennes(),
    chargerSeancesSurPeriode(debut, fin),
  ]);
  return {
    ...resumerAbsences(seances, presences, maintenant),
    du: toLocalISODate(debut),
    au: toLocalISODate(fin),
    misAJour: new Date().toISOString(),
  };
};
