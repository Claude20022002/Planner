// Rôle : lectures des résultats publiés. Aucune copie, ni cache, ni champ hors liste blanche.
import { localeEcran } from '../../../shared/dates.js';
import { planner } from '../api/client';

export const LIMITE_PAGE = 20;

const morceau = (nom, valeur) => (valeur == null || valeur === '' ? null : `${nom}=${encodeURIComponent(valeur)}`);

/** « Toute l'année » : `annee` seul. Un semestre : `annee` et `periode`. */
export const cheminPublications = ({ annee, periode, page = 1, limite = LIMITE_PAGE } = {}) => {
  const parts = [morceau('page', page), morceau('limite', limite), morceau('annee', annee), morceau('periode', periode)];
  return `/evaluations/mes-publications?${parts.filter(Boolean).join('&')}`;
};

/** L'adresse ne porte que l'identifiant du semestre. */
export const cheminPublication = (idContexte) => `/evaluations/mes-publications/${encodeURIComponent(idContexte)}`;

export const estHorsLigne = (erreur) => Boolean(erreur) && (erreur.code === 'RESEAU' || Number(erreur.statut ?? erreur.status) === 0);
export const estIntrouvable = (erreur) => Number(erreur?.statut ?? erreur?.status) === 404;

export const lirePublications = async (filtre = {}) => {
  const corps = await planner(cheminPublications(filtre));
  const page = pagePublications(corps);
  return {
    ...page,
    page: Number(corps?.page) || Number(filtre.page) || 1,
    limite: Number(corps?.limite) || Number(filtre.limite) || LIMITE_PAGE,
  };
};

export const lirePublication = async (idContexte) => vueDetail(await planner(cheminPublication(idContexte)));

const nombre = (valeur) => {
  if (valeur == null || valeur === '') return null;
  const n = Number(valeur);
  return Number.isFinite(n) ? n : null;
};

/** Moyenne à deux décimales selon la langue. `null` si elle manque : l'écran dit qu'il n'y a pas de moyenne. */
export const formaterMoyenne = (valeur, langue) => {
  const n = nombre(valeur);
  if (n == null) return null;
  return n.toLocaleString(localeEcran(langue), { minimumFractionDigits: 2, maximumFractionDigits: 2 });
};

/** Même règle que le site : deux décimales pour une moyenne, crédits sans zéros superflus. */
export const formaterNombreEvaluation = (valeur, langue, { moyenne = false } = {}) => (
  moyenne ? (formaterMoyenne(valeur, langue) ?? '') : formaterCredits(valeur, langue)
);

/** Crédits sans zéros superflus. */
export const formaterCredits = (valeur, langue) => {
  const n = nombre(valeur);
  if (n == null) return '';
  return n.toLocaleString(localeEcran(langue), { maximumFractionDigits: 2 });
};

/** Liste : identité du semestre, moyenne, crédits, décision. Pas de note d'épreuve, pas de rang. */
export const vueListe = (publication) => ({
  id_contexte: publication?.id_contexte ?? null,
  niveau: publication?.niveau ?? null,
  semestre_cursus: publication?.semestre_cursus ?? null,
  publie_le: publication?.publie_le ?? null,
  moyenne_semestre: publication?.moyenne_semestre ?? null,
  credits_acquis: publication?.credits_acquis ?? null,
  decision: publication?.decision ?? null,
});

/** Détail : la liste, plus chaque module (libellé, moyenne, état, crédits). */
export const vueDetail = (publication) => ({
  ...vueListe(publication),
  lignes_modules: (publication?.lignes_modules || []).map((ligne) => ({
    id_module: ligne?.id_module ?? null,
    libelle: ligne?.libelle || '',
    moyenne: ligne?.moyenne ?? null,
    credits_acquis: ligne?.credits_acquis ?? null,
    etat: ligne?.etat ?? null,
  })),
});

export const pagePublications = (corps) => ({
  publications: (Array.isArray(corps?.publications) ? corps.publications : []).map(vueListe),
  total: Number(corps?.total) || 0,
});
