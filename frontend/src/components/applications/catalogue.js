/**
 * Catalogue des douze applications par rôle (ADM-01 lot d, § 4.2 du plan ; UIX-14 § 4.3 et 4.6) : chaque
 * application a son rôle propriétaire ; elle est visible si au moins une de ses rubriques l'est, et une
 * rubrique l'est si les droits du compte ouvrent sa page (même table que la garde, DROITS_PAGES).
 * Données et calculs seuls, sans JSX : les rubriques et leurs icônes sont dans layouts/navigation/.
 */
import { DROITS_PAGES } from '../layouts/navigation/droitsPages.js';
import { aRole, regleSatisfaite } from '../../utils/droits.js';

/** Les douze applications, dans l'ordre de la grille : [identifiant, rôle ou rôles propriétaires]. */
export const APPLICATIONS = [
  ['systeme', 'admin_systeme'],
  ['direction', 'direction'],
  ['scolarite', 'scolarite'],
  ['pedagogie', 'resp_pedagogique'],
  ['planification', 'resp_planification'],
  ['salles', 'resp_salles'],
  ['comptabilite', 'comptabilite'],
  ['enseignant', ['enseignant', 'intervenant']],
  ['bibliotheque', 'resp_pedagogique'],
  ['etudiant', 'etudiant'],
  ['vie_scolaire', 'vie_scolaire'],
  ['observation', 'observateur'],
];

/** Règle de la page d'une adresse : la sienne, ou celle de sa route à paramètres (« /evaluations/gestion/:id? »). */
export const regleDeLaPage = (chemin) => {
  const motif = Object.keys(DROITS_PAGES).find((cle) => cle === chemin || cle.startsWith(`${chemin}/:`));
  return motif ? DROITS_PAGES[motif] : undefined;
};

/**
 * Une rubrique est-elle visible pour ce compte ? Sa règle propre (`regle`) quand la page sert plusieurs
 * publics, sinon celle de sa page ; `si(user, contexte)` ajoute une condition (fonction allumée, accès réel).
 */
export const rubriqueVisible = (user, rubrique, contexte = {}) =>
  (!rubrique.si || rubrique.si(user, contexte)) && regleSatisfaite(user, rubrique.regle ?? regleDeLaPage(rubrique.path));

/**
 * Applications du compte : celles dont il a le rôle propriétaire d'abord, puis les autres, dans l'ordre du
 * tableau. Une adresse n'apparaît qu'une fois dans la grille, dans la première application qui la porte.
 * `rubriques` : liste de { app, key, path, aussi?, icon?, regle?, si? }.
 */
export const construireApplications = (user, rubriques, contexte = {}) => {
  const proprietaire = ([, roles]) => [].concat(roles).some((role) => aRole(user, role));
  const ordre = [...APPLICATIONS.filter(proprietaire), ...APPLICATIONS.filter((a) => !proprietaire(a))];
  const vues = new Set();
  return ordre.map(([id]) => {
    const liste = rubriques.filter((r) => r.app === id && !vues.has(r.path) && rubriqueVisible(user, r, contexte));
    liste.forEach((r) => vues.add(r.path));
    // eslint-disable-next-line no-unused-vars
    const affichees = liste.map(({ app, regle, si, ...reste }) => reste);
    return { id, icone: id, rubriques: affichees, chemin: affichees[0]?.path };
  }).filter((app) => app.rubriques.length);
};

const normaliser = (texte) => String(texte ?? '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLocaleLowerCase().trim();

/** Retrouve l'application d'une adresse, de ses alias ou de ses sous-pages. */
export const trouverApplication = (applications, chemin) => {
  const adresse = chemin.split(/[?#]/)[0].replace(/\/$/, '');
  return applications.find((app) => app.rubriques.some((r) => [r.path, ...(r.aussi ?? [])].some((base) => adresse === base || adresse.startsWith(`${base}/`))));
};

/** Recherche traduite, sans distinction d'accents ni de casse ; ne modifie jamais le catalogue. */
export const filtrerApplications = (applications, recherche, traduire) => {
  const mots = normaliser(recherche).split(/\s+/).filter(Boolean);
  return applications.map((app) => {
    const titre = traduire(`applications.${app.id}.titre`);
    const resume = traduire(`applications.${app.id}.resume`);
    const rubriques = app.rubriques.filter((r) => mots.every((mot) => normaliser(`${titre} ${resume} ${traduire(r.key)}`).includes(mot)));
    return { ...app, rubriques };
  }).filter((app) => app.rubriques.length);
};
