/**
 * Ce que le tableau d'une partie montre : les lignes de réponses avec leurs barres, et les joueurs du
 * classement. Le dernier de la classe n'est jamais au tableau (QJE-19, § 4).
 */

export const LETTRES = 'ABCDEFGH';
/** Joueurs montrés au classement et à la fin. */
export const JOUEURS_MONTRES = 10;

/**
 * Une ligne par réponse possible, ou null quand la question n'a pas de choix (texte, nombre, ordre…).
 * `part` va de 0 à 1, sur les étudiants qui ont répondu ; null tant que le vote est ouvert.
 */
export const lignesReponses = (question, { correction = null, recues = 0, vrai = 'Vrai', faux = 'Faux' } = {}) => {
  const choix = question?.type === 'vrai_faux' ? [{ id: 'true', texte: vrai }, { id: 'false', texte: faux }] : question?.options;
  if (!['vrai_faux', 'choix_unique', 'choix_multiple'].includes(question?.type) || !Array.isArray(choix)) return null;
  const bonnes = [].concat(correction?.bonne_reponse ?? []).map(String);
  const comptes = new Map((correction?.repartition ?? []).map((r) => [String(r.id), r.nombre]));
  return choix.map((c, i) => {
    const nombre = correction ? comptes.get(String(c.id)) ?? 0 : null;
    return { id: String(c.id), lettre: LETTRES[i] ?? String(i + 1), texte: c.texte, nombre, part: correction ? (recues ? Math.min(1, nombre / recues) : 0) : null, bonne: Boolean(correction) && bonnes.includes(String(c.id)) };
  });
};

/** Bonne réponse d'une question où l'on écrit (mot ou nombre), en texte ; « » avant la correction, null pour les autres types. */
export const bonneReponseEcrite = (question, correction) => {
  if (!['reponse_courte', 'numerique'].includes(question?.type)) return null;
  const bonne = correction?.bonne_reponse;
  if (bonne === undefined || bonne === null) return '';
  if (question.type === 'reponse_courte') return [].concat(bonne).join(' · ');
  return [bonne.valeur, bonne.tolerance ? `± ${bonne.tolerance}` : null, bonne.unite].filter((x) => x !== null && x !== undefined && x !== '').join(' ');
};

/** Les premiers joueurs, sans ceux du dernier rang ; tous à égalité, tous montrés. */
export const joueursAuTableau = (classement, limite = JOUEURS_MONTRES) => {
  const joueurs = classement ?? [];
  const dernier = Math.max(0, ...joueurs.map((j) => j.rang));
  const tousEgaux = joueurs.every((j) => j.rang === dernier);
  return joueurs.filter((j) => tousEgaux || j.rang !== dernier).slice(0, limite);
};
