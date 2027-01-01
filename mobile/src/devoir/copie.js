// Rôle : choisit une copie de devoir et refuse un faux type avant l'envoi. Le serveur revérifie (avenant 4, M8).
import * as DocumentPicker from 'expo-document-picker';
import { File } from 'expo-file-system';
import { typesDeNature } from '../../../shared/devoirs/natures.js';
import { entetesAuthentifies, planner } from '../api/client';
import envoyerFichier from '../api/envoiFichier';
import { apiPlanner } from '../config';
import { premiersOctets } from '../apercu/octets';
import { controlerEnvoi, TYPES_COPIE_RENDUE } from '../apercu/signatures';
import { effacerCopie } from '../fichiers/copies';

const TYPE_LU = { pdf: 'application/pdf', png: 'image/png', jpeg: 'image/jpeg', webp: 'image/webp' };
const WORD = 'application/vnd.openxmlformats-officedocument.wordprocessingml.document';
const POWERPOINT = 'application/vnd.openxmlformats-officedocument.presentationml.presentation';

/** Type d'un fichier déjà contrôlé. Word et PowerPoint ont la même signature : le type annoncé, puis le nom, les séparent. */
const typeDe = (signature, mime, nom) => {
  if (signature !== 'zip') return TYPE_LU[signature];
  const annonce = String(mime ?? '').split(';')[0].trim().toLowerCase();
  if (annonce === WORD || annonce === POWERPOINT) return annonce;
  return /\.pptx$/i.test(nom ?? '') ? POWERPOINT : WORD;
};

/** Ce devoir accepte-t-il ce fichier ? Sans nature, tout fichier contrôlé passe (COU-19). */
const admis = (signature, fichier, nature) => !nature || typesDeNature(nature).includes(typeDe(signature, fichier.mimeType, fichier.name));

/** Lit les premiers octets et tranche. Rien n'est envoyé ici. */
export const jugerCopie = (octets, mime, nom) => controlerEnvoi(octets, TYPES_COPIE_RENDUE, mime, nom);

/** Ouvre le sélecteur sur les formats du devoir, puis refuse aussitôt un fichier dont la signature ou le format ne correspond pas : certains téléphones montrent tous les fichiers. */
export const choisirCopie = async (nature = null) => {
  let resultat;
  try {
    resultat = await DocumentPicker.getDocumentAsync({ type: [...typesDeNature(nature)], copyToCacheDirectory: true });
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
  if (!verdict.ok || !admis(verdict.nature, choisi, nature)) {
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
