/**
 * Examens publiés de l'étudiant : `GET /api/examens/mes-examens` (épreuves publiées de ses groupes,
 * ancêtres compris, avec sa convocation : salle, place, heure). Le serveur renvoie aussi le nom, le
 * numéro et les surveillants : ils ne sont ni lus ni gardés, donc ni affichés ni mis en cache.
 * Pas de fenêtre de dates : la liste est complète.
 */
import { maintenantEcole } from '../../../shared/dates.js';
import { planner } from '../api/client';

const heureCourte = (valeur) => (valeur ? String(valeur).slice(0, 5) : null);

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

/** Convocation : salle, place et heure seulement. Le nom, le prénom et le numéro sont écartés. */
const normaliserConvocation = (c) => (c ? {
  salle: c.salle || null,
  place: c.place ?? null,
  heure_convocation: heureCourte(c.heure_convocation),
} : null);

/** Noms des salles : chaînes, ou objets `{ salle: { nom_salle } }` renvoyés par le serveur. */
const nomsSalles = (salles) => (Array.isArray(salles) ? salles : [])
  .map((s) => (typeof s === 'string' ? s : s?.salle?.nom_salle ?? s?.nom_salle ?? ''))
  .filter(Boolean);

/** Normalise un examen : date, heures, salles, cours, convocation. */
export const normaliserExamen = (x) => ({
  id: x.id ?? x.id_session,
  titre: x.titre || '',
  date: String(x.date || '').slice(0, 10),
  heure_debut: heureCourte(x.heure_debut),
  heure_fin: heureCourte(x.heure_fin),
  cours: x.cours ? { code: x.cours.code ?? x.cours.code_cours ?? '', nom: x.cours.nom ?? x.cours.nom_cours ?? '' } : null,
  salles: nomsSalles(x.salles),
  convocation: normaliserConvocation(x.convocation),
});

/**
 * Lignes de la convocation à afficher : salle, place, heure. Null si l'étudiant n'a pas de
 * convocation (épreuve de contrôle, ou sans placement).
 */
export const lignesConvocation = (examen) => {
  const c = examen?.convocation;
  if (!c || (!c.salle && c.place == null && !c.heure_convocation)) return null;
  return { salle: c.salle, place: c.place, heure: c.heure_convocation };
};

/** À venir d'abord (date puis heure), puis passés du plus récent au plus ancien. */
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

/** Examens de l'étudiant (une seule requête). */
export const chargerExamens = async ({ maintenant = maintenantEcole() } = {}) => {
  const reponse = await planner('/examens/mes-examens');
  const liste = Array.isArray(reponse) ? reponse : [];
  return { ...trierExamens(liste, maintenant), misAJour: new Date().toISOString() };
};

/**
 * Ce qui est gardé hors ligne : la liste complète seulement. « À venir » et « Passés »
 * se recalculent à l'affichage (trierExamens), à l'heure de l'école du moment.
 */
export const resumeExamensAffichables = ({ tous = [] }) => ({ tous });

/** Vingt passés les plus récents à l'écran. La liste complète reste dans les données. */
export const LIMITE_PASSES_AFFICHES = 20;
export const passesAffiches = (passes) => (passes || []).slice(0, LIMITE_PASSES_AFFICHES);
