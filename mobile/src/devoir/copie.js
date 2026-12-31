// Rôle : choisit une copie de devoir et refuse un faux type avant l'envoi. Le serveur revérifie (avenant 4, M8).
import * as DocumentPicker from 'expo-document-picker';
import { File } from 'expo-file-system';
import { entetesAuthentifies, planner } from '../api/client';
import envoyerFichier from '../api/envoiFichier';
import { apiPlanner } from '../config';
import { premiersOctets } from '../apercu/octets';
import { controlerEnvoi, TYPES_COPIE_RENDUE } from '../apercu/signatures';
import { effacerCopie } from '../fichiers/copies';

// Sans les anciens .doc et .ppt, comme le serveur
const TYPES_CHOIX = [
  'application/pdf',
  'image/png',
  'image/jpeg',
  'image/webp',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  'application/vnd.openxmlformats-officedocument.presentationml.presentation',
];

/** Lit les premiers octets et tranche. Rien n'est envoyé ici. */
export const jugerCopie = (octets, mime, nom) => controlerEnvoi(octets, TYPES_COPIE_RENDUE, mime, nom);

/** Ouvre le sélecteur, puis refuse aussitôt un fichier dont la signature ne correspond pas. */
export const choisirCopie = async () => {
  let resultat;
  try {
    resultat = await DocumentPicker.getDocumentAsync({ type: TYPES_CHOIX, copyToCacheDirectory: true });
  } catch {
    return { ok: false, raison: 'echec' };
  }
  if (resultat?.canceled || !resultat?.assets?.[0]) return { ok: false, raison: 'annule' };
  const choisi = resultat.assets[0];
  let octets;
  try {
    octets = await premiersOctets(choisi.uri);
  } catch {
    effacerCopie(choisi.uri);
    return { ok: false, raison: 'echec' };
  }
  const verdict = jugerCopie(octets, choisi.mimeType, choisi.name);
  if (!verdict.ok) {
    effacerCopie(choisi.uri);
    return { ok: false, raison: 'signature' };
  }
  return { ok: true, uri: choisi.uri, nom: choisi.name || 'copie', mime: choisi.mimeType || 'application/octet-stream', taille: choisi.size ?? null, ...verdict };
};

/**
 * Envoie la copie seulement si la signature tient encore sur le fichier entier. `signal` arrête l'envoi,
 * `surProgression` reçoit le pourcentage parti. Un jeton expiré est renouvelé par le client partagé
 * (lecture du devoir), puis l'envoi est rejoué une fois.
 */
export const envoyerCopie = async (id, fichier, { signal, surProgression } = {}) => {
  let octets;
  try {
    octets = new Uint8Array(await new File(fichier.uri).bytes());
  } catch {
    return { ok: false, raison: 'echec' };
  }
  if (!jugerCopie(octets.subarray(0, 16), fichier.mime, fichier.nom).ok) return { ok: false, raison: 'signature' };
  const chemin = `/devoirs/${encodeURIComponent(id)}`;
  const partir = () => envoyerFichier({
    url: `${apiPlanner()}${chemin}/copie?nom=${encodeURIComponent(fichier.nom)}`,
    entetes: { ...entetesAuthentifies(), Accept: 'application/json', 'Content-Type': fichier.mime },
    contenu: octets,
    signal,
    surProgression,
  });
  try {
    let reponse = await partir();
    if (reponse.statut === 401) {
      await planner(`${chemin}/fichier`);
      reponse = await partir();
    }
    if (reponse.ok) return { ok: true };
    return { ok: false, raison: reponse.code === 'DEPOT_FERME' ? 'ferme' : 'echec' };
  } catch {
    return { ok: false, raison: signal?.aborted ? 'arrete' : 'echec' };
  }
};
