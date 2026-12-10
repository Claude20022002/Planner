/**
 * Absences de l'étudiant : croise les séances publiées (`chargerSeances`) et
 * `GET /api/presences/miennes`. Absence = séance non annulée, terminée, sans présence
 * (Q30). Une séance annulée, à reprogrammer ou à venir n'est jamais une absence.
 * Le serveur ne renvoie que les 100 présences les plus récentes, sans filtre de date.
 * Si la liste en a 100, la fenêtre fiable commence à la date de la plus ancienne
 * (`marque_le`, heure de l'école). Une séance de cette date ou antérieure, sans présence
 * connue, n'est ni présente ni absente : elle est inconnue et hors du taux. Le serveur n'est pas modifié.
 */
import { maintenantEcole } from '../../../shared/dates.js';
import { toLocalISODate } from '../../../shared/session.js';
import { planner } from '../api/client';
import { chargerSeances } from '../api/donnees';
import { semainesDesAbsences } from './diagrammesAbsences';

/** Borne du serveur pour `/emplois-du-temps/moi` (monEmploiDuTemps.js). */
export const JOURS_MAX_EDT = 62;

/** Plafond de GET /api/presences/miennes (scanAppel.js). */
export const LIMITE_PRESENCES = 100;

/** Date de l'école (AAAA-MM-JJ) d'un instant. */
const dateEcoleDe = (instant) => {
  const d = instant instanceof Date ? instant : new Date(instant);
  if (Number.isNaN(d.getTime())) return null;
  return toLocalISODate(maintenantEcole(d));
};

/**
 * Début de la fenêtre fiable, ou null si la liste n'atteint pas le plafond.
 * Les séances de cette date ou antérieures, sans présence connue, sont inconnues.
 */
export const bornePresences = (presences) => {
  const liste = Array.isArray(presences) ? presences : [];
  if (liste.length < LIMITE_PRESENCES) return null;
  const dates = liste.map((p) => dateEcoleDe(typeof p === 'object' ? p?.marque_le : null)).filter(Boolean).sort();
  return dates[0] ?? null;
};

/**
 * Lendemain calendaire d'une date AAAA-MM-JJ. Le libellé part de ce jour :
 * les séances du jour `depuis` restent inconnues. `depuis` lui-même ne change pas.
 */
export const lendemainIso = (iso) => {
  const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(String(iso ?? ''));
  if (!m) return null;
  const d = new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]) + 1);
  const mois = String(d.getMonth() + 1).padStart(2, '0');
  const jour = String(d.getDate()).padStart(2, '0');
  return `${d.getFullYear()}-${mois}-${jour}`;
};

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

/** Fenêtres d'au plus 61 jours (borne serveur : 62, marge d'un changement d'heure). */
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
 * Une absence : séance terminée (fin <= maintenant), qui a bien eu lieu, sans présence.
 * `presences` = liste d'id_affectation ou d'objets { id_affectation }.
 */
export const estAbsence = (seance, presences, maintenant = maintenantEcole()) => {
  if (!seance || STATUTS_SANS_ABSENCE.has(seance.status)) return false;
  if (!seance.end || seance.end > maintenant) return false;
  const ids = idsDe(presences);
  if (horsFenetre(seance, bornePresences(presences), ids)) return false;
  return !ids.has(seance.id);
};

/** Identifiants d'affectation présents : depuis un Set, une liste d'id ou une liste d'objets. */
const idsDe = (presences) => (presences instanceof Set
  ? presences
  : new Set((presences || []).map((p) => (typeof p === 'object' ? p?.id_affectation : p))));

/**
 * Séance à la date de la plus ancienne présence (ou avant) sans présence connue : la limite a pu
 * couper sa présence le même jour, donc elle est inconnue (ni absence ni présence).
 */
const horsFenetre = (seance, depuis, ids) => Boolean(depuis && seance?.date && String(seance.date) <= depuis && !ids.has(seance.id));

const cleMois = (seance) => String(seance.date || '').slice(0, 7);

const cleCours = (seance) => seance.courseCode || seance.course || String(seance.id);

/**
 * Résume absences et taux à partir de séances déjà chargées et des présences.
 */
export const resumerAbsences = (seances, presences, maintenant = maintenantEcole()) => {
  const liste = Array.isArray(presences) ? presences : [];
  const depuis = bornePresences(liste);
  const ids = idsDe(liste);
  const passees = (seances || []).filter((s) => s?.end && s.end <= maintenant && !STATUTS_SANS_ABSENCE.has(s.status));
  const inconnues = passees.filter((s) => horsFenetre(s, depuis, ids));
  const terminees = passees.filter((s) => !horsFenetre(s, depuis, ids));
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
    depuis,
    inconnues,
  };
};

/**
 * Ce qui est gardé hors ligne : les totaux, le taux, les cours et les semaines
 * (début et nombre, sans séance). Ni séance, ni présence, ni nom d'enseignant
 * (le cache est effacé à la déconnexion).
 */
export const resumeAffichable = (r) => ({
  taux: r.taux,
  depuis: r.depuis,
  totalAbsences: r.totalAbsences,
  totalTerminees: r.totalTerminees,
  parCours: (r.parCours || []).map(({ code, nom, nombre }) => ({ code, nom, nombre })),
  parMois: (r.parMois || []).map(({ mois, nombre }) => ({ mois, nombre })),
  semaines: semainesDesAbsences(r.absences).map(({ debut, nombre }) => ({ debut, nombre })),
});

const jourMural = (date) => new Date(date.getFullYear(), date.getMonth(), date.getDate());

/** Début de l'année active, ou null. Les périodes sont des semestres, pas des absences. */
const debutAnneeActive = async () => {
  const annees = await planner('/calendrier/annees');
  const active = (Array.isArray(annees) ? annees : []).find((a) => a.active);
  const iso = String(active?.date_debut || '').slice(0, 10);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(iso)) return null;
  const [y, m, d] = iso.split('-').map(Number);
  return new Date(y, m - 1, d);
};

/**
 * Charge les absences depuis le début de l'année active (fenêtres de 61 jours),
 * jusqu'à maintenant. Heure de l'école pour « terminée ».
 */
export const chargerAbsences = async ({
  du,
  au,
  maintenant = maintenantEcole(),
} = {}) => {
  const fin = au ?? maintenant;
  const repli = ajouterJours(jourMural(fin), -(JOURS_MAX_EDT - 1));
  const debut = du ?? (await debutAnneeActive()) ?? repli;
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
