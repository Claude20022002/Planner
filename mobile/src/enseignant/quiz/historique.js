// Rôle : quiz déjà donnés aux étudiants (MOB-25, lot A) : ceux qui sont ouverts et l'historique, avec leur classe ; peut-on relancer.
import { estOuverte } from './passation';

export const estDirect = (passation) => passation?.mode === 'direct';

/**
 * `quiz` : la banque sans les archives (listerQuiz) ; `classes` : celles de l'enseignant.
 * Rend `{ enCours, donnes }`, du plus récent au plus ancien. `relancable` est faux quand le quiz n'est plus
 * dans la banque : le serveur archive un quiz déjà passé au lieu de le supprimer.
 */
export const rangerPassations = (passations, quiz, classes) => {
  const connus = new Set((quiz ?? []).map((q) => q.id_questionnaire));
  const groupes = new Map((classes ?? []).map((c) => [c.id_groupe, c]));
  const lignes = (passations ?? [])
    .filter((p) => (p.nature ?? 'quiz') === 'quiz')
    .map((p) => ({ ...p, classe: groupes.get(p.id_groupe)?.nom_groupe ?? null, effectif: groupes.get(p.id_groupe)?.effectif ?? null, relancable: connus.has(p.id_questionnaire) }))
    .sort((a, b) => new Date(b.cree_le ?? 0) - new Date(a.cree_le ?? 0));
  return { enCours: lignes.filter(estOuverte), donnes: lignes.filter((p) => !estOuverte(p)) };
};

/**
 * Ce qui concerne un groupe : ses quiz en cours, ceux qu'il a déjà reçus, et `quiz`, la banque sans ces deux-là,
 * pour qu'un quiz ne soit jamais listé deux fois sur l'écran d'une classe.
 */
export const deLaClasse = ({ quiz = [], enCours, donnes }, idGroupe) => {
  const siens = (p) => String(p.id_groupe) === String(idGroupe);
  const classe = { enCours: enCours.filter(siens), donnes: donnes.filter(siens) };
  const recus = new Set([...classe.enCours, ...classe.donnes].map((p) => p.id_questionnaire));
  return { ...classe, quiz: quiz.filter((q) => !recus.has(q.id_questionnaire)) };
};

export const cheminResultats = (idSession) => `/quiz-enseignant/passation/${idSession}`;

/** Partie jouée, arrêtée, ou fermée en cours de route : même règle que le serveur (resultatsDirect.js). */
const directTermine = (passation) => passation.direct_etape === 'termine' || passation.statut === 'fermee';

/** Écran d'une passation : le pilotage tant qu'un direct n'est pas terminé, sinon ses résultats. */
export const cheminPassation = (passation) => (estDirect(passation) && !directTermine(passation) ? `/direct/quiz/${passation.id_session}` : cheminResultats(passation.id_session));

/** « Donner aux étudiants » avec la même classe et le même mode, que l'enseignant peut changer. */
export const cheminRelance = (passation) => ({
  pathname: '/quiz-enseignant/donner/[id]',
  params: { id: String(passation.id_questionnaire), mode: estDirect(passation) ? 'direct' : 'seul', ...(passation.id_groupe ? { groupe: String(passation.id_groupe) } : {}) },
});
