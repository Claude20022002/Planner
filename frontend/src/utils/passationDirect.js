/**
 * Diffusion en direct vue après coup (QJE-19, lot 1a) : où elle en est, ce qu'on peut encore en
 * faire, et la bonne réponse écrite en clair. Fonctions pures, partagées par la liste des
 * diffusions et la page des résultats.
 */

export const estDirect = (session) => session?.mode === 'direct';

/** Partie jouée ou arrêtée, ou diffusion fermée en cours de route : même règle que le serveur. */
export const estTermine = (session) => session?.direct_etape === 'termine' || session?.statut === 'fermee';

/** Boutons d'un direct : une partie finie ne se rejoint plus, la rouvrir n'aurait aucun effet. */
export const actionsDirect = (session) => {
  const finie = session?.direct_etape === 'termine';
  const ouverte = session?.statut === 'ouverte';
  return { reprendre: ouverte && !finie, code: ouverte && !finie, fermer: ouverte, rouvrir: !ouverte && !finie, classement: finie };
};

/** « 37,5 % » dans la langue de l'écran ; null si la réussite n'est pas connue. */
export const pourcent = (valeur, locale) => (valeur === null || valeur === undefined ? null : new Intl.NumberFormat(locale, { style: 'percent', maximumFractionDigits: 1 }).format(valeur / 100));

/** Bonne réponse en une ligne, pour les questions sans barres ; null quand les barres la montrent. */
export const bonneReponseEnClair = ({ question, bonne_reponse: bonne }, locale) => {
  if (bonne === null || bonne === undefined) return null;
  if (question.type === 'reponse_courte') return [].concat(bonne).join(' · ');
  if (question.type === 'ordre') {
    const textes = new Map((question.elements ?? []).map((e) => [e.id, e.texte]));
    return bonne.map((id) => textes.get(id) ?? id).join(' → ');
  }
  if (question.type === 'numerique') {
    const nombre = (n) => new Intl.NumberFormat(locale, { maximumFractionDigits: 10 }).format(n);
    return [nombre(bonne.valeur), bonne.tolerance ? `± ${nombre(bonne.tolerance)}` : null, bonne.unite].filter(Boolean).join(' ');
  }
  return null;
};
