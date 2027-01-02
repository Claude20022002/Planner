/**
 * Écran de l'application ouvert par une alerte (liste des alertes, ou notification push touchée),
 * d'après son lien (lot R-14). Seuls des écrans internes sont ouverts ; tout autre lien mène à la
 * liste des alertes.
 *
 * Quiz : le serveur peut préciser la partie dans le lien, sans gêner le site qui l'ignore :
 * « /jeux?partie=<id> » ouvre directement la partie en cours, « /jeux?resultats=<id> » ses
 * résultats ; « /jeux » seul ouvre la page Activités. Emploi du temps : « ?date=AAAA-MM-JJ » ouvre la
 * semaine de cette date (report de séance). Cours : « /mes-cours/<cours>/<groupe> » (nouveau
 * sondage, lot EC-9) ouvre l'écran du cours. Devoir, examens, quiz en direct, report et disponibilités
 * dépendent du rôle : chaque écran n'existe que pour celui qui reçoit l'alerte.
 */

import { lireAvisPerdus } from '../../../shared/cours/avisPerdus.js';

// « /outils/minuteur » : l'alerte de fin du minuteur, posée par le téléphone lui-même (MOB-30)
// « /absences » : la décision d'un justificatif (VSC-03a) ouvre l'écran des absences
const ECRANS_AUTORISES = new Set(['/', '/semaine', '/alertes', '/jeux', '/absences', '/outils/minuteur']);
const ANNONCE = /^\/annonces\/(\d+)$/;
// « /appel/<id> » : le rappel d'appel d'une séance, ouvert à son enseignant (MOB-02)
const APPEL = /^\/appel\/(\d{1,10})$/;
const QUIZ = /^\/jeux\?(partie|resultats)=(\d+)$/;
const SEMAINE = /^\/emploi-du-temps(?:\/\w+)?\?date=(\d{4}-\d{2}-\d{2})$/;
const COURS = /^\/mes-cours\/(\d{1,10})\/(\d{1,10})$/;
const DEMANDE = /^\/demandes\/(\d{1,10})$/;
const DEVOIR = /^\/jeux\/devoirs-fichier\/(\d{1,10})$/;
const QUIZ_EN_DIRECT = /^\/quiz\/code\/\w+$/;
const REPORT = /^\/demandes-report(?:\?demande=\d{1,10})?$/;

const ecranEtudiant = (lien) => {
  const devoir = DEVOIR.exec(lien);
  if (devoir) return `/devoir/${devoir[1]}?type=fichier`;
  if (lien === '/mes-examens') return '/etudes/examens';
  return QUIZ_EN_DIRECT.test(lien) ? '/scanner' : null;
};

const ecranEnseignant = (lien) => {
  // « Des étudiants sont perdus » : la page de la classe, qui dit si cela continue (COU-20)
  const perdus = lireAvisPerdus(lien);
  if (perdus) return `/classes/${perdus.idCours}-${perdus.idGroupe}`;
  if (REPORT.test(lien)) return '/service?partie=reports';
  if (lien === '/disponibilites') return '/service?partie=disponibilites';
  if (lien === '/mes-services') return '/service?partie=services';
  return lien === '/mes-affectations' ? '/semaine' : null;
};

/** Chemin de l'application pour le lien d'une alerte, selon le `role` du compte. */
export const ecranDeLien = (lien, role = 'etudiant') => {
  if (typeof lien !== 'string') return '/alertes';
  // Report : la semaine de la nouvelle date (« ?date=AAAA-MM-JJ »), sinon la semaine en cours
  const semaine = SEMAINE.exec(lien);
  if (semaine) return `/semaine?date=${semaine[1]}`;
  if (lien.startsWith('/emploi-du-temps')) return '/semaine';
  const annonce = ANNONCE.exec(lien);
  if (annonce) return `/annonce/${annonce[1]}`;
  const appel = APPEL.exec(lien);
  if (appel) return `/appel/${appel[1]}`;
  const cours = COURS.exec(lien);
  if (cours) return `/cours/${cours[1]}-${cours[2]}`;
  const quiz = QUIZ.exec(lien);
  if (quiz) return quiz[1] === 'partie' ? `/partie/${quiz[2]}` : `/resultats/${quiz[2]}`;
  const demande = DEMANDE.exec(lien);
  if (demande) return `/demandes/${demande[1]}`;
  if (lien === '/absences') return '/etudes/absences';
  if (ECRANS_AUTORISES.has(lien)) return lien;
  return (role === 'enseignant' ? ecranEnseignant : ecranEtudiant)(lien) ?? '/alertes';
};

/** Vrai si toucher l'alerte ouvre un écran précis (pas seulement la liste des alertes). */
export const alerteOuvrable = (lien, role) => ecranDeLien(lien, role) !== '/alertes';
