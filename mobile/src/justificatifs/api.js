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

export const mesAbsences = async () => (await planner('/justificatifs/absences'))?.data ?? [];
export const mesDepots = async () => (await planner('/justificatifs/mes'))?.data ?? [];
export const retirerDepot = (id) => planner(`/justificatifs/${encodeURIComponent(id)}`, { method: 'DELETE' });

const envoyerUneFois = async (seances, contenu, type) => {
  const controleur = new AbortController();
  const minuterie = setTimeout(() => controleur.abort(), DELAI_ENVOI_MS);
  try {
    return await fetch(`${apiPlanner()}/justificatifs?seances=${seances.join(',')}`, {
      method: 'POST',
      headers: { ...entetesAuthentifies(), Accept: 'application/json', 'Content-Type': type },
      body: contenu,
      signal: controleur.signal,
    });
  } catch {
    throw new ErreurApi(0, 'Réseau indisponible', 'RESEAU');
  } finally {
    clearTimeout(minuterie);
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
 */
export const deposer = async (seances, { uri, type, octets }) => {
  const contenu = await lireFichierLocal(uri, octets);
  let reponse = await envoyerUneFois(seances, contenu, type);
  if (reponse.status === 401) {
    await mesDepots();
    reponse = await envoyerUneFois(seances, contenu, type);
  }
  if (!reponse.ok) throw await lireErreur(reponse);
  return JSON.parse(await reponse.text());
};
