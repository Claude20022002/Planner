/**
 * Examens publiés de l'étudiant (champ `examens` de `/emplois-du-temps/moi`).
 * Convocation individuelle (EDT-06) réservée à l'administration : non lue ici.
 * Borne serveur : 62 jours par requête.
 */
import { maintenantEcole } from '../../../shared/dates.js';
import { toLocalISODate } from '../../../shared/session.js';
import { chargerSeances } from '../api/donnees';
import { JOURS_MAX_EDT, fenetresEdt } from './absences.js';

const ajouterJours = (date, n) => {
  const d = new Date(date);
  d.setDate(d.getDate() + n);
  return d;
};

const dateHeure = (examen) => {
  const jour = String(examen?.date || '').slice(0, 10);
  const heure = String(examen?.heure_debut || '00:00').slice(0, 5);
  if (!jour) return null;
  const [y, m, d] = jour.split('-').map(Number);
  const [h, mi] = heure.split(':').map(Number);
  return new Date(y, m - 1, d, h || 0, mi || 0);
};

/** True si l'examen n'a pas encore commencé à l'heure de l'école. */
export const estAVenir = (examen, maintenant = maintenantEcole()) => {
  const debut = dateHeure(examen);
  return Boolean(debut && debut > maintenant);
};

/**
 * Normalise un examen API : date, heures, salles, cours.
 * Les salles sont des noms (monEmploiDuTemps) ; pas de place/convocation.
 */
export const normaliserExamen = (x) => ({
  id: x.id,
  titre: x.titre || '',
  date: String(x.date || '').slice(0, 10),
  heure_debut: x.heure_debut ? String(x.heure_debut).slice(0, 5) : null,
  heure_fin: x.heure_fin ? String(x.heure_fin).slice(0, 5) : null,
  cours: x.cours ? { code: x.cours.code || '', nom: x.cours.nom || '' } : null,
  salles: Array.isArray(x.salles) ? x.salles.filter(Boolean) : [],
});

/**
 * À venir d'abord (date puis heure), puis passés du plus récent au plus ancien.
 */
export const trierExamens = (examens, maintenant = maintenantEcole()) => {
  const liste = (examens || []).map(normaliserExamen);
  const aVenir = liste.filter((x) => estAVenir(x, maintenant));
  const passes = liste.filter((x) => !estAVenir(x, maintenant));
  const parDebut = (a, b) => {
    const da = dateHeure(a)?.getTime() ?? 0;
    const db = dateHeure(b)?.getTime() ?? 0;
    return da - db;
  };
  aVenir.sort(parDebut);
  passes.sort((a, b) => parDebut(b, a));
  return { aVenir, passes, tous: [...aVenir, ...passes] };
};

/** Charge les examens sur [du, au] via l'emploi du temps (fenêtres de 62 j). */
export const chargerExamens = async ({
  du,
  au,
  maintenant = maintenantEcole(),
} = {}) => {
  const debutRef = maintenant;
  const debut = du ?? new Date(debutRef.getFullYear(), debutRef.getMonth(), debutRef.getDate());
  const fin = au ?? ajouterJours(debut, JOURS_MAX_EDT);
  const lots = await Promise.all(
    fenetresEdt(debut, fin).map(({ du: a, au: b }) => chargerSeances(a, b))
  );
  const parId = new Map();
  for (const lot of lots) {
    for (const x of lot.examens || []) parId.set(x.id, x);
  }
  const classes = trierExamens([...parId.values()], maintenant);
  return {
    ...classes,
    du: toLocalISODate(debut),
    au: toLocalISODate(fin),
    // `maintenant` est déjà l'horloge murale : on lit ses chiffres, sans second décalage.
    aujourdhui: toLocalISODate(maintenant),
    misAJour: new Date().toISOString(),
    // Rappel : convocations EDT-06 hors portée étudiant
    convocationsDisponibles: false,
  };
};
