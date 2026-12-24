// Rôle : lectures des résultats publiés. Aucune copie sur le téléphone, ni champ hors liste blanche.
import { localeEcran } from '../../../shared/dates.js';
import { planner } from '../api/client';

export const LIMITE_PAGE = 20;

const morceau = (nom, valeur) => (valeur == null || valeur === '' ? null : `${nom}=${encodeURIComponent(valeur)}`);

/** « Toute l'année » : `annee` seul. Un semestre : `annee` et `periode`. */
export const cheminPublications = ({ annee, periode, page = 1, limite = LIMITE_PAGE } = {}) => {
  const parts = [morceau('page', page), morceau('limite', limite), morceau('annee', annee), morceau('periode', periode)];
  return `/evaluations/mes-publications?${parts.filter(Boolean).join('&')}`;
};

/** Même filtres que la liste des semestres, sur les épreuves publiées. */
export const cheminEpreuves = ({ annee, periode, page = 1, limite = LIMITE_PAGE } = {}) => {
  const parts = [morceau('page', page), morceau('limite', limite), morceau('annee', annee), morceau('periode', periode)];
  return `/evaluations/mes-epreuves?${parts.filter(Boolean).join('&')}`;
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

export const lireEpreuves = async (filtre = {}) => {
  const corps = await planner(cheminEpreuves(filtre));
  return {
    epreuves: (Array.isArray(corps?.epreuves) ? corps.epreuves : []).map(vueEpreuve),
    total: Number(corps?.total) || 0,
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

/** Note d'épreuve : jusqu'à six décimales, sans zéros superflus. */
export const formaterNote = (valeur, langue) => {
  const n = nombre(valeur);
  if (n == null) return '';
  return n.toLocaleString(localeEcran(langue), { maximumFractionDigits: 6 });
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

/** Une tentative publiée. Pas de motif, pas de rang, pas d'identifiant de compte. */
export const vueEpreuve = (ligne) => ({
  id_contexte: ligne?.id_contexte ?? null,
  id_epreuve: ligne?.id_epreuve ?? null,
  id_unite: ligne?.id_unite ?? null,
  id_module: ligne?.id_module ?? null,
  libelle: ligne?.libelle || '',
  type: ligne?.type || '',
  date: ligne?.date ?? null,
  tentative: ligne?.tentative === 2 ? 2 : 1,
  etat: ligne?.etat === 'absent' ? 'absent' : 'note',
  note: ligne?.etat === 'absent' ? null : (ligne?.note ?? null),
  bareme: ligne?.bareme ?? null,
  note_retenue: ligne?.note_retenue ?? null,
  libelle_unite: ligne?.libelle_unite || '',
  libelle_matiere: ligne?.libelle_matiere || '',
});

/** Réglage de l'école (MOB-21 B1) : toute valeur autre que « coefficients » vaut « crédits ». */
const modeAffichage = (valeur) => (valeur === 'coefficients' ? 'coefficients' : 'credits');

const vueMatiere = (ligne) => ({
  id_module: ligne?.id_module ?? null,
  libelle: ligne?.libelle || '',
  moyenne: ligne?.moyenne ?? null,
  coefficient: ligne?.coefficient ?? null,
  etat: ligne?.etat ?? null,
  epreuves: (ligne?.epreuves || []).map(vueEpreuve),
});

const vueUnite = (ligne) => ({
  id_unite: ligne?.id_unite ?? null,
  libelle: ligne?.libelle || '',
  moyenne: ligne?.moyenne ?? null,
  credits: ligne?.credits ?? null,
  credits_acquis: ligne?.credits_acquis ?? null,
  coefficient: ligne?.coefficient ?? null,
  etat: ligne?.etat ?? null,
  matieres: (ligne?.matieres || []).map(vueMatiere),
});

/**
 * Détail. `unites` seulement au format unités : une publication historique
 * reste la liste plate des matières, sans épreuve reconstituée.
 */
export const vueDetail = (publication) => ({
  ...vueListe(publication),
  format: publication?.format === 'unites' ? 'unites' : 'matieres',
  mode_affichage_resultats: modeAffichage(publication?.mode_affichage_resultats),
  echelle: publication?.echelle ?? null,
  lignes_modules: (publication?.lignes_modules || []).map((ligne) => ({
    id_module: ligne?.id_module ?? null,
    libelle: ligne?.libelle || '',
    moyenne: ligne?.moyenne ?? null,
    credits_acquis: ligne?.credits_acquis ?? null,
    coefficient: ligne?.coefficient ?? null,
    etat: ligne?.etat ?? null,
  })),
  unites: publication?.format === 'unites' ? (publication.unites || []).map(vueUnite) : [],
});

/** La plus récente d'abord. Une date inconnue passe après toutes les dates connues. */
export const ordonnerEpreuves = (lignes) => [...(lignes || [])]
  .map((ligne, index) => ({ ligne, index }))
  .sort((a, b) => {
    if (a.ligne.date == null && b.ligne.date == null) return a.index - b.index;
    if (a.ligne.date == null) return 1;
    if (b.ligne.date == null) return -1;
    if (a.ligne.date !== b.ligne.date) return a.ligne.date < b.ligne.date ? 1 : -1;
    return a.index - b.index;
  })
  .map(({ ligne }) => ligne);

/** Regroupe des épreuves déjà ordonnées : un titre de date, les inconnues en dernier groupe. */
export const groupesParDate = (lignes) => {
  const groupes = [];
  ordonnerEpreuves(lignes).forEach((ligne) => {
    const date = ligne.date ?? null;
    const dernier = groupes.at(-1);
    if (!dernier || dernier.date !== date) groupes.push({ date, lignes: [ligne] });
    else dernier.lignes.push(ligne);
  });
  return groupes;
};

export const pagePublications = (corps) => ({
  mode_affichage_resultats: modeAffichage(corps?.mode_affichage_resultats),
  publications: (Array.isArray(corps?.publications) ? corps.publications : []).map(vueListe),
  total: Number(corps?.total) || 0,
});
