// Rôle : appels des projets de filière (lot 13m) : liste paginée et fiche, gardées dans `planner.cache.*` pour une lecture hors réseau ; 404 = rien ; sondage de la tuile.
import { planner } from '../api/client';
import { ecrireCache, lireCache, oublierCache } from '../cache';
import { fonctionFermee } from '../justificatifs/regles';
import { lireListe, lireProjet, projetsDuCours } from './lire';

export const LIMITE_PROJETS = 20;
// Le plus que le serveur accepte en une page
const LIMITE_COURS = 100;
const CLE_LISTE = 'projets';
const cleProjet = (id) => `projet-${id}`;

const horsLigne = (erreur) => erreur?.code === 'RESEAU' || Number(erreur?.statut) === 0;
const absent = (erreur) => Number(erreur?.statut) === 404;

/**
 * Une page de la liste : `{ projets, page, suite, garde }`. `garde` est la date ISO de la copie montrée hors
 * réseau, sinon null. Seule la page 1 est gardée. Un 404 donne la liste vide ; les autres erreurs remontent.
 */
export const chargerProjets = async (page = 1) => {
  try {
    const liste = lireListe(await planner(`/projets-filiere?page=${page}&limite=${LIMITE_PROJETS}`), page);
    if (page === 1) await ecrireCache(CLE_LISTE, liste);
    return { ...liste, garde: null };
  } catch (erreur) {
    if (absent(erreur)) return { projets: [], page, suite: false, garde: null };
    if (page === 1 && horsLigne(erreur)) {
      const cache = await lireCache(CLE_LISTE);
      if (cache?.donnees) return { ...cache.donnees, suite: false, garde: cache.le };
    }
    throw erreur;
  }
};

/**
 * Projets d'un seul cours (MOB-24) : le serveur filtre, et un serveur plus ancien, qui rend tout, est filtré ici.
 * La copie de la liste entière sert hors réseau et n'est jamais remplacée par cette liste partielle.
 */
export const chargerProjetsDuCours = async (idCours) => {
  try {
    const liste = lireListe(await planner(`/projets-filiere?page=1&limite=${LIMITE_COURS}&cours=${encodeURIComponent(idCours)}`), 1);
    return projetsDuCours(liste.projets, idCours);
  } catch (erreur) {
    if (absent(erreur)) return [];
    const cache = horsLigne(erreur) ? await lireCache(CLE_LISTE) : null;
    if (cache?.donnees) return projetsDuCours(cache.donnees.projets, idCours);
    throw erreur;
  }
};

/**
 * La fiche : `{ projet, garde }`. Un 404 (projet retiré ou hors portée) donne `{ projet: null }` et efface la
 * fiche gardée ; hors réseau, la fiche gardée est rendue si elle existe.
 */
export const chargerProjet = async (id) => {
  try {
    const projet = lireProjet(await planner(`/projets-filiere/${encodeURIComponent(id)}`));
    if (projet) await ecrireCache(cleProjet(id), projet);
    return { projet, garde: null };
  } catch (erreur) {
    if (absent(erreur)) {
      await oublierCache(cleProjet(id));
      return { projet: null, garde: null };
    }
    if (horsLigne(erreur)) {
      const cache = await lireCache(cleProjet(id));
      if (cache?.donnees) return { projet: cache.donnees, garde: cache.le };
    }
    throw erreur;
  }
};

/** La tuile se cache seulement quand la route répond 404 sans code (installation sans VSC-15), comme Absences. */
export const sonderProjets = async () => {
  try {
    await planner('/projets-filiere?page=1&limite=1');
    return true;
  } catch (erreur) {
    return !fonctionFermee(erreur);
  }
};
