// Rôle : ce que chaque ligne de la page d'une classe annonce (MOB-25, lot A) : son nombre, sa dernière date, ce qui attend l'enseignant.
import { chargerFilsQuestions } from '../api/donnees';
import { statistiques } from '../enseignant/formulaires/api';
import { lireDroitsQuestions } from '../enseignant/questions/api';
import { deLaClasse, rangerPassations } from '../enseignant/quiz/historique';

/** La plus récente de ces dates ISO, ou null */
export const plusRecente = (dates) => (dates ?? []).filter(Boolean).map(String).sort().at(-1) ?? null;

/** Date du dernier support déposé, d'après l'espace de la classe */
export const dernierSupport = (espace) => plusRecente((espace?.sections ?? []).flatMap((s) => (s.supports ?? []).map((x) => x.createdAt)));

/** Le serveur laisse-t-il répondre ? Un refus (403, 404) dit non ; une panne remonte à l'appelant. */
export const peutRepondre = async (idCours, idGroupe) => {
  try {
    return (await lireDroitsQuestions(idCours, idGroupe))?.peut_repondre === true;
  } catch (erreur) {
    if ([403, 404].includes(Number(erreur?.statut ?? erreur?.status))) return false;
    throw erreur;
  }
};

/**
 * Questions de la classe : null si l'enseignant ne peut pas y répondre. Le serveur ne donne pas de total,
 * mais des pages : au-delà d'une page, `plus` dit que le nombre est un minimum.
 */
export const resumerQuestions = async (idCours, idGroupe) => {
  if (!(await peutRepondre(idCours, idGroupe))) return null;
  try {
    const page = await chargerFilsQuestions(idCours, idGroupe);
    const fils = page?.fils ?? [];
    const total = { nombre: fils.length, plus: Boolean(page?.curseur) };
    if (!total.plus) return { total, attente: { nombre: fils.filter((f) => f.etat === 'a_repondre').length, plus: false } };
    const reste = await chargerFilsQuestions(idCours, idGroupe, { filtre: 'sans_reponse' });
    return { total, attente: { nombre: (reste?.fils ?? []).length, plus: Boolean(reste?.curseur) } };
  } catch {
    // Les droits sont là, le compte non : la ligne reste, sans nombre
    return { total: null, attente: null };
  }
};

/** Quiz donnés à ce groupe : combien, et combien sont ouverts. */
export const resumerQuiz = (passations, idGroupe) => {
  const { enCours, donnes } = deLaClasse(rangerPassations(passations), idGroupe);
  return { nombre: enCours.length + donnes.length, ouverts: enCours.length };
};

/** Sondages de la classe : null si l'école les a fermés ou si la classe n'est pas à cet enseignant. */
export const resumerSondages = ({ actif, gere, sondages }) =>
  (actif && gere ? { nombre: sondages.length, ouverts: sondages.filter((s) => statistiques(s).ouvert).length } : null);
