// Rôle : déposer le rapport ou la présentation d'un stage (STA-05, lot D1) : choix du fichier, contrôle de ses premiers octets, envoi avec la version lue. Après une réponse perdue, la fiche est relue avant de conclure. Le serveur revérifie tout.
import * as DocumentPicker from 'expo-document-picker';
import { File } from 'expo-file-system';
import * as Network from 'expo-network';
import { entetesAuthentifies, renouvelerJetons } from '../api/client';
import envoyerFichier from '../api/envoiFichier';
import { premiersOctets } from '../apercu/octets';
import { controlerEnvoi } from '../apercu/signatures';
import { apiPlanner } from '../config';
import { effacerCopie } from '../justificatifs/depot';
import { reseauCoupe } from './convention';
import { cheminStage, lireMonStage } from './monStage';

/** Plafond du serveur : 20 Mio. */
export const TAILLE_MAX_OCTETS = 20 * 1024 * 1024;
const FORMATS = {
  rapport: { nature: 'pdf', suffixe: '.pdf', mime: 'application/pdf' },
  presentation: { nature: 'zip', suffixe: '.pptx', mime: 'application/vnd.openxmlformats-officedocument.presentationml.presentation' },
};
const RAISONS = { 400: 'format', 401: 'session', 403: 'interdit', 404: 'interdit', 409: 'clos', 413: 'tropLourd', 415: 'format', 429: 'occupe', 503: 'occupe' };

/** Un PDF pour le rapport, un PPTX pour la présentation : le nom et les octets doivent le dire tous les deux. */
export const jugerRemise = (type, octets, nom) => {
  const { nature, suffixe, mime } = FORMATS[type];
  return String(nom ?? '').toLowerCase().endsWith(suffixe) && controlerEnvoi(octets, [nature], mime, nom).ok;
};

/** Rend `{ ok, uri, nom, taille }` ou `{ ok: false, raison }`. Rien ne part ; un fichier refusé ne reste pas dans le cache. */
export const choisirRemise = async (type) => {
  let choisi;
  try {
    const choix = await DocumentPicker.getDocumentAsync({ type: FORMATS[type].mime, copyToCacheDirectory: true, multiple: false });
    if (choix?.canceled || !choix?.assets?.[0]) return { ok: false, raison: 'annule' };
    choisi = choix.assets[0];
    const taille = Number(choisi.size) || new File(choisi.uri).size || 0;
    const raison = taille > TAILLE_MAX_OCTETS ? 'tropLourd' : jugerRemise(type, await premiersOctets(choisi.uri), choisi.name) ? null : 'format';
    if (!raison) return { ok: true, uri: choisi.uri, nom: choisi.name, taille };
    effacerCopie(choisi.uri);
    return { ok: false, raison };
  } catch {
    if (choisi) effacerCopie(choisi.uri);
    return { ok: false, raison: 'lecture' };
  }
};

const horsConnexion = async () => {
  try {
    return reseauCoupe(await Network.getNetworkStateAsync());
  } catch {
    return false;
  }
};

const relire = (id) => lireMonStage(id).catch(() => null);

/**
 * L'envoi a-t-il abouti malgré l'absence de réponse claire ? L'étudiant est seul à déposer : la version
 * suivante, au poids exact du fichier, est la sienne.
 */
const rapprocher = async (id, avant, octets, raison) => {
  const vue = await relire(id);
  if (!vue) return { ok: false, raison: 'nonConfirme' };
  const apres = vue.remises.find((r) => r.type === avant.type);
  if (apres?.canal === 'numerique' && apres.version === avant.version + 1 && apres.fichier?.taille === octets.length) return { ok: true, vue };
  return { ok: false, raison: apres && apres.version !== avant.version ? 'modifie' : raison, vue };
};

/**
 * `remise` : celle qui est à l'écran ; sa version protège un dépôt plus récent, et rend un second essai sans danger.
 * Rend `{ ok, vue }` ou `{ ok: false, raison, vue }` ; `vue`, la fiche relue, manque si elle n'a pas pu l'être.
 */
export const deposerRemise = async (id, remise, fichier, { signal, surProgression } = {}) => {
  if (await horsConnexion()) return { ok: false, raison: 'horsLigne' };
  let octets;
  try {
    octets = new Uint8Array(await new File(fichier.uri).bytes());
  } catch {
    return { ok: false, raison: 'lecture' };
  }
  if (!jugerRemise(remise.type, octets.subarray(0, 16), fichier.nom)) return { ok: false, raison: 'format' };
  const partir = () => envoyerFichier({
    url: `${apiPlanner()}${cheminStage(id)}/remises/${remise.type}/fichier`,
    entetes: {
      ...entetesAuthentifies(),
      Accept: 'application/json',
      'Content-Type': FORMATS[remise.type].mime,
      'X-Nom-Fichier': encodeURIComponent(fichier.nom),
      ...(remise.version > 0 ? { 'If-Match': `"${remise.version}"` } : { 'If-None-Match': '*' }),
    },
    contenu: octets,
    signal,
    surProgression,
  });
  let reponse;
  try {
    reponse = await partir();
    if (reponse.statut === 401 && (await renouvelerJetons())) reponse = await partir();
  } catch {
    // Coupure ou arrêt : le fichier a pu arriver juste avant
    return rapprocher(id, remise, octets, signal?.aborted ? 'arrete' : 'nonConfirme');
  }
  // Déposé : une relecture en échec ne doit pas dire le contraire
  if (reponse.ok) return { ok: true, vue: await relire(id) };
  const { statut, code } = reponse;
  if (RAISONS[statut]) {
    return { ok: false, raison: code === 'REMISE_PAPIER_FIGEE' ? 'papier' : RAISONS[statut], vue: statut === 409 ? await relire(id) : null };
  }
  return rapprocher(id, remise, octets, 'nonConfirme');
};
