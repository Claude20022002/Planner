// Rôle : choisit une copie de devoir et refuse un faux type avant l'envoi. Le serveur revérifie (avenant 4, M8).
import * as DocumentPicker from 'expo-document-picker';
import { File } from 'expo-file-system';
import { entetesAuthentifies } from '../api/client';
import { apiPlanner } from '../config';
import { premiersOctets } from '../apercu/octets';
import { controlerEnvoi, TYPES_COPIE } from '../apercu/signatures';

const TYPES_CHOIX = [
  'application/pdf',
  'image/png',
  'image/jpeg',
  'image/webp',
  'application/msword',
  'application/vnd.ms-powerpoint',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  'application/vnd.openxmlformats-officedocument.presentationml.presentation',
];

/** Lit les premiers octets et tranche. Rien n'est envoyé ici. */
export const jugerCopie = (octets, mime, nom) => controlerEnvoi(octets, TYPES_COPIE, mime, nom);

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
    return { ok: false, raison: 'echec' };
  }
  const verdict = jugerCopie(octets, choisi.mimeType, choisi.name);
  if (!verdict.ok) return { ok: false, raison: 'signature' };
  return { ok: true, uri: choisi.uri, nom: choisi.name || 'copie', mime: choisi.mimeType || 'application/octet-stream', taille: choisi.size ?? null, ...verdict };
};

/** Envoie la copie seulement si la signature tient encore sur le fichier entier. */
export const envoyerCopie = async (id, fichier) => {
  let octets;
  try {
    octets = new Uint8Array(await new File(fichier.uri).bytes());
  } catch {
    return { ok: false, raison: 'echec' };
  }
  if (!jugerCopie(octets.subarray(0, 16), fichier.mime, fichier.nom).ok) return { ok: false, raison: 'signature' };
  const url = `${apiPlanner()}/devoirs/${encodeURIComponent(id)}/copie?nom=${encodeURIComponent(fichier.nom)}`;
  let reponse;
  try {
    reponse = await fetch(url, {
      method: 'PUT',
      headers: { ...entetesAuthentifies(), Accept: 'application/json', 'Content-Type': fichier.mime },
      body: octets,
    });
  } catch {
    return { ok: false, raison: 'echec' };
  }
  if (!reponse.ok) return { ok: false, raison: 'echec' };
  return { ok: true };
};
