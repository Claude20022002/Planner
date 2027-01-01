import { apiPlanner } from '../config';
import { ErreurApi, entetesAuthentifies, planner } from '../api/client';
import { lireFichierLocal } from './lecture';

/**
 * Appels des justificatifs d'absence (VSC-03a, lot 2 ; contrat : docs/api/justificatifs.md). Le fichier part
 * en corps brut, avec son type pour seul en-tête de contenu : aucun nom de fichier n'est envoyé ni écrit
 * (les noms finissent dans les journaux d'accès). Aucune file d'envoi : un fichier de santé n'attend pas
 * dans le téléphone ; si le réseau manque, l'écran garde le choix et l'étudiant relance d'un geste.
 */

const DELAI_ENVOI_MS = 60_000;

/** Sans `du` et `au` ensemble, le serveur garde sa fenêtre de 90 jours. Avec les deux, la période choisie. */
const suitePeriode = ({ du, au } = {}) => (du && au ? `?du=${encodeURIComponent(du)}&au=${encodeURIComponent(au)}` : '');

// Une réponse sans liste est une lecture ratée, jamais « aucune absence »
const illisible = () => new ErreurApi(502, 'Réponse illisible', 'REPONSE_ILLISIBLE');
const listeDe = (reponse) => {
  if (!Array.isArray(reponse?.data)) throw illisible();
  return reponse.data;
};

/** Les absences vues par le dépôt : fermées (404) avec lui. */
export const mesAbsences = async (periode) => listeDe(await planner(`/justificatifs/absences${suitePeriode(periode)}`));

/**
 * Les absences à lire, dépôt ouvert ou non (MOB-31) : { depotOuvert, absences }. Un serveur plus ancien
 * ne connaît pas cette route et répond 404, avec ou sans code : l'application lit alors celle du dépôt, comme avant.
 */
export const lireAbsences = async (periode) => {
  let reponse;
  try {
    reponse = await planner(`/presences/absences${suitePeriode(periode)}`);
  } catch (erreur) {
    if (erreur?.statut !== 404) throw erreur;
    return { depotOuvert: true, absences: await mesAbsences(periode) };
  }
  if (typeof reponse?.depot_ouvert !== 'boolean') throw illisible();
  return { depotOuvert: reponse.depot_ouvert, absences: listeDe(reponse) };
};
export const mesDepots = async () => (await planner('/justificatifs/mes'))?.data ?? [];
export const retirerDepot = (id) => planner(`/justificatifs/${encodeURIComponent(id)}`, { method: 'DELETE' });

const erreurReseau = () => new ErreurApi(0, 'Réseau indisponible', 'RESEAU');

// Fetch n'expose pas les octets envoyés. La version C écoute la progression du POST natif.
const envoyerAvecProgression = (url, headers, contenu, signal, surProgression) => {
  const requete = new XMLHttpRequest();
  const arreter = () => requete.abort();
  return new Promise((resoudre, rejeter) => {
    requete.upload.addEventListener('progress', ({ loaded }) => {
      if (!signal.aborted) surProgression(Math.min(100, Math.floor(100 * loaded / contenu.size)));
    });
    requete.onload = () => {
      const { status, responseText } = requete;
      resoudre({ status, ok: status >= 200 && status < 300, text: () => responseText });
    };
    requete.onerror = requete.ontimeout = requete.onabort = rejeter;
    requete.open('POST', url);
    for (const [nom, valeur] of Object.entries(headers)) requete.setRequestHeader(nom, valeur);
    signal.addEventListener('abort', arreter);
    surProgression(0);
    requete.send(contenu);
  }).finally(() => signal.removeEventListener('abort', arreter));
};

const envoyerUneFois = async (seances, contenu, type, { signal, surProgression }) => {
  if (signal?.aborted) throw erreurReseau();
  const controleur = new AbortController();
  const arreter = () => controleur.abort();
  const minuterie = setTimeout(arreter, DELAI_ENVOI_MS);
  signal?.addEventListener('abort', arreter);
  try {
    const url = `${apiPlanner()}/justificatifs?seances=${seances.join(',')}`;
    const headers = { ...entetesAuthentifies(), Accept: 'application/json', 'Content-Type': type };
    if (surProgression) return await envoyerAvecProgression(url, headers, contenu, controleur.signal, surProgression);
    return await fetch(url, { method: 'POST', headers, body: contenu, signal: controleur.signal });
  } catch {
    throw erreurReseau();
  } finally {
    clearTimeout(minuterie);
    signal?.removeEventListener('abort', arreter);
  }
};

const lireErreur = async (reponse) => {
  let donnees = null;
  try {
    donnees = JSON.parse(await reponse.text());
  } catch {
    donnees = null;
  }
  return new ErreurApi(reponse.status, donnees?.message, donnees?.code);
};

/**
 * Dépose un justificatif pour ces absences. `fichier` : { uri, type, octets } (photo réduite ou PDF choisi).
 * Le fichier est lu et sa taille contrôlée avant tout envoi : une lecture ratée lève `LECTURE` sans rien envoyer.
 * Un jeton expiré est renouvelé par le client partagé (lecture de « mes dépôts »), puis l'envoi est rejoué une fois.
 * `signal` arrête le POST et empêche une relance. `surProgression` reçoit le pourcentage des octets du fichier envoyés.
 */
export const deposer = async (seances, { uri, type, octets }, options = {}) => {
  const contenu = await lireFichierLocal(uri, octets);
  let reponse = await envoyerUneFois(seances, contenu, type, options);
  if (reponse.status === 401 && !options.signal?.aborted) {
    await mesDepots();
    reponse = await envoyerUneFois(seances, contenu, type, options);
  }
  if (!reponse.ok) throw await lireErreur(reponse);
  return JSON.parse(await reponse.text());
};
