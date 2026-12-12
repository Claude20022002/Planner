/**
 * Page d'un cours de la version A (plan mob-version-a.md, § 4.2 et question 18 ; décision de
 * Whissy du 12 déc. : un cours ouvre toujours sa page). Le paramètre de l'adresse est soit
 * « idCours-idGroupe » (une classe, aussi le lien des notifications), soit le code du cours.
 * Règles pures : aucune lecture, aucun texte affiché.
 */

const CLASSE = /^(\d{1,10})-(\d{1,10})$/;

/** { idCours, idGroupe } pour une classe, { code } sinon */
export const lireParametre = (valeur) => {
  const texte = typeof valeur === 'string' ? valeur : '';
  const classe = CLASSE.exec(texte);
  return classe ? { idCours: Number(classe[1]), idGroupe: Number(classe[2]), code: null } : { idCours: null, idGroupe: null, code: texte || null };
};

/** Adresse de la page d'un cours de Mes cours : sa classe s'il en a une, sinon son code */
export const parametreDuCours = (cours) => cours.classe ?? cours.code;

/** La classe du cours parmi celles de l'étudiant (/etudiant/cours), ou null */
export const classeDuCours = (classes = [], { idCours, idGroupe, code }) =>
  classes.find((c) => (idCours != null ? c.id_cours === idCours && c.id_groupe === idGroupe : c.code_cours === code)) ?? null;

/** Séances à venir du cours (ni finies), de la plus proche à la plus lointaine, `max` au plus */
export const seancesDuCours = (seances = [], code, maintenant, max = 8) =>
  seances
    .filter((s) => code && s.courseCode === code && s.start && s.end && s.end > maintenant)
    .sort((a, b) => a.start - b.start)
    .slice(0, max);
