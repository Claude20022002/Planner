/**
 * Écran de l'application ouvert par une alerte (liste des alertes, ou notification push touchée),
 * d'après son lien (lot R-14). Seuls des écrans internes sont ouverts ; tout autre lien mène à la
 * liste des alertes.
 *
 * Quiz : le serveur peut préciser la partie dans le lien, sans gêner le site qui l'ignore :
 * « /jeux?partie=<id> » ouvre directement la partie en cours, « /jeux?resultats=<id> » ses
 * résultats ; « /jeux » seul ouvre la page Activités. Emploi du temps : Maintenant, qui porte la
 * semaine dans la version A (question 6 du plan mob-version-a.md) ; « ?date=AAAA-MM-JJ » y montre
 * le jour de cette date (report de séance). Cours : « /mes-cours/<cours>/<groupe> » (nouveau
 * sondage, lot EC-9) ouvre l'écran du cours.
 */

const ECRANS_AUTORISES = new Set(['/', '/alertes', '/jeux']);
const ANNONCE = /^\/annonces\/(\d+)$/;
const QUIZ = /^\/jeux\?(partie|resultats)=(\d+)$/;
const SEMAINE = /^\/emploi-du-temps(?:\/\w+)?\?date=(\d{4}-\d{2}-\d{2})$/;
const COURS = /^\/mes-cours\/(\d{1,10})\/(\d{1,10})$/;

/** Chemin de l'application pour le lien d'une alerte. */
export const ecranDeLien = (lien) => {
  if (typeof lien !== 'string') return '/alertes';
  // Report : le jour de la nouvelle date (« ?date=AAAA-MM-JJ »), sinon aujourd'hui
  const semaine = SEMAINE.exec(lien);
  if (semaine) return `/?date=${semaine[1]}`;
  if (lien.startsWith('/emploi-du-temps')) return '/';
  const annonce = ANNONCE.exec(lien);
  if (annonce) return `/annonce/${annonce[1]}`;
  const cours = COURS.exec(lien);
  if (cours) return `/cours/${cours[1]}-${cours[2]}`;
  const quiz = QUIZ.exec(lien);
  if (quiz) return quiz[1] === 'partie' ? `/partie/${quiz[2]}` : `/resultats/${quiz[2]}`;
  return ECRANS_AUTORISES.has(lien) ? lien : '/alertes';
};

/** Vrai si toucher l'alerte ouvre un écran précis (pas seulement la liste des alertes). */
export const alerteOuvrable = (lien) => ecranDeLien(lien) !== '/alertes';
