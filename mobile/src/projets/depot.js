// Rôle : dépôt d'un rendu de projet (MOB-21, lot A1) : choix du fichier ou de la photo, lecture de l'ETag, envoi PUT avec le contrat de VSC-15b. Le serveur décide des droits.
import * as DocumentPicker from 'expo-document-picker';
import * as Network from 'expo-network';
import { apiPlanner, configurationSure } from '../config';
import { ErreurApi, entetesAuthentifies, planner } from '../api/client';
import { lireFichierLocal } from '../justificatifs/lecture';
import { ChoixRefuse, choisirPhoto, effacerCopie, prendrePhoto } from '../justificatifs/depot';
import { poidsLisible } from '../justificatifs/regles';

export { ChoixRefuse, effacerCopie, poidsLisible };

/** Plafond du serveur pour un rendu (VSC-15b) : 20 Mio. */
export const TAILLE_MAX_OCTETS = 20 * 1024 * 1024;
const DELAI_MS = 600_000;
const DOCX = 'application/vnd.openxmlformats-officedocument.wordprocessingml.document';
const PPTX = 'application/vnd.openxmlformats-officedocument.presentationml.presentation';
const TYPES = {
  fichier: ['application/pdf', DOCX, 'image/png', 'image/jpeg', 'image/webp'],
  presentation: ['application/pdf', PPTX],
};
const PAR_EXT = {
  pdf: 'application/pdf', docx: DOCX, pptx: PPTX, png: 'image/png', jpg: 'image/jpeg', jpeg: 'image/jpeg', webp: 'image/webp',
};
const PAR_STATUT = { 400: 'refuse', 403: 'interdit', 409: 'clos', 412: 'version', 413: 'tropLourd', 415: 'typeRefuse', 428: 'version' };

const erreurReseau = () => new ErreurApi(0, 'Réseau indisponible', 'RESEAU');
const adresse = (id, jalon) => `${apiPlanner()}/projets-filiere/${encodeURIComponent(id)}/jalons/${encodeURIComponent(jalon)}/mon-rendu`;
const condition = (etag) => (etag ? { 'If-Match': etag } : { 'If-None-Match': '*' });

/** Type MIME du fichier choisi, d'après le sélecteur ou l'extension. */
export const mimeDe = (mime, nom, typeLivrable) => {
  const acceptes = TYPES[typeLivrable] ?? [];
  if (acceptes.includes(mime)) return mime;
  const ext = String(nom ?? '').split('.').pop()?.toLowerCase();
  const depuisNom = PAR_EXT[ext];
  return acceptes.includes(depuisNom) ? depuisNom : null;
};

/** Adresse HTTPS sans identifiants, 2048 signes au plus, ou null. */
export const lienHttps = (texte) => {
  if (typeof texte !== 'string' || texte.length > 2048 || !/^https:\/\//i.test(texte) || /[\s\\]/u.test(texte)) return null;
  try {
    const url = new URL(texte);
    return url.username || url.password ? null : texte;
  } catch {
    return null;
  }
};

/** Clé de texte sous `app.projets.erreurs` : le statut du serveur, jamais son code HTTP à l'écran. */
export const cleErreur = (erreur) => {
  if (erreur?.code === 'LECTURE') return 'lecture';
  if (erreur?.code === 'LIEN') return 'lien';
  if (erreur?.code === 'RESEAU' || Number(erreur?.statut) === 0) return 'reseau';
  return PAR_STATUT[erreur?.statut] ?? 'echec';
};

/** Hors réseau : seul `NONE` ou une lecture en échec. L'écriture se fait en ligne seulement. */
export const horsReseau = async () => {
  try {
    const etat = await Network.getNetworkStateAsync();
    return etat?.type === 'NONE' || etat?.isConnected === false;
  } catch {
    return true;
  }
};

const avisFichier = (fichier, typeLivrable) => {
  if (!fichier?.octets) return 'vide';
  if (!mimeDe(fichier.type, fichier.nom, typeLivrable)) return 'typeRefuse';
  if (fichier.octets > TAILLE_MAX_OCTETS) return 'tropLourd';
  return null;
};
export { avisFichier };

/** Photo prise : le moteur des justificatifs, avec un nom pour le contrat de la route. */
export const prendrePhotoRendu = async () => {
  const photo = await prendrePhoto();
  return photo ? { ...photo, nom: 'photo.jpg' } : null;
};

/** Photo de la galerie : même moteur, même nom générique. */
export const choisirPhotoRendu = async () => {
  const photo = await choisirPhoto();
  return photo ? { ...photo, nom: 'photo.jpg' } : null;
};

/** Document selon le type du jalon. 20 Mio au plus. Le nom part au serveur. */
export const choisirDocument = async (typeLivrable) => {
  const types = TYPES[typeLivrable];
  if (!types) return null;
  const choix = await DocumentPicker.getDocumentAsync({ type: types, copyToCacheDirectory: true, multiple: false });
  if (choix.canceled || !choix.assets?.length) return null;
  const { uri, size, name, mimeType } = choix.assets[0];
  if (!size) {
    effacerCopie(uri);
    throw new ChoixRefuse('vide');
  }
  if (size > TAILLE_MAX_OCTETS) {
    effacerCopie(uri);
    throw new ChoixRefuse('tropLourd');
  }
  const type = mimeDe(mimeType, name, typeLivrable);
  if (!type) {
    effacerCopie(uri);
    throw new ChoixRefuse('typeRefuse');
  }
  return { uri, type, octets: size, nom: name || 'rendu' };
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

const fetchSur = async (url, options) => {
  if (!configurationSure()) throw new ErreurApi(0, 'Configuration non sécurisée', 'CONFIG_HTTP');
  const controleur = new AbortController();
  const minuterie = setTimeout(() => controleur.abort(), DELAI_MS);
  try {
    return await fetch(url, { ...options, signal: options.signal ?? controleur.signal });
  } catch {
    throw erreurReseau();
  } finally {
    clearTimeout(minuterie);
  }
};

const avecJeton = async (faire) => {
  let reponse = await faire();
  if (reponse.status === 401) {
    await planner('/projets-filiere?page=1&limite=1').catch(() => {});
    reponse = await faire();
  }
  return reponse;
};

const lireCorps = async (reponse) => {
  try {
    return JSON.parse(await reponse.text());
  } catch {
    return null;
  }
};

/** Types de livrable des jalons, lus sur la fiche brute. Un jalon sans type n'est pas rendu. */
export const lireTypesJalons = async (id) => {
  try {
    const fiche = await planner(`/projets-filiere/${encodeURIComponent(id)}`);
    return (Array.isArray(fiche?.jalons) ? fiche.jalons : [])
      .filter((j) => Number.isInteger(j?.id_jalon) && j.id_jalon > 0 && (Boolean(TYPES[j.type_livrable]) || j.type_livrable === 'lien'))
      .map((j) => ({ id: j.id_jalon, type: j.type_livrable }));
  } catch {
    return [];
  }
};

/** GET mon-rendu : `{ etat, peut_rendre, rendu, etag }`, ou null si le jalon n'a pas de livrable. */
export const lireMonRendu = async (id, jalon) => {
  const reponse = await avecJeton(() => fetchSur(adresse(id, jalon), {
    headers: { Accept: 'application/json', ...entetesAuthentifies() },
  }));
  if (reponse.status === 404) return null;
  if (!reponse.ok) throw await lireErreur(reponse);
  const donnees = await lireCorps(reponse);
  return { etat: donnees?.etat, peut_rendre: donnees?.peut_rendre === true, rendu: donnees?.rendu ?? null, etag: reponse.headers.get('ETag') };
};

const envoyer = async (id, jalon, { headers, body }, etag) => {
  const reponse = await avecJeton(() => fetchSur(adresse(id, jalon), {
    method: 'PUT',
    headers: { Accept: 'application/json', ...entetesAuthentifies(), ...headers, ...condition(etag) },
    body,
  }));
  if (!reponse.ok) throw await lireErreur(reponse);
  return { rendu: await lireCorps(reponse), etag: reponse.headers.get('ETag') };
};

/** Premier dépôt : `If-None-Match: *`. Remplacement : `If-Match` avec l'ETag lu. */
export const deposerFichier = async (id, jalon, fichier, { etag } = {}) => {
  const contenu = await lireFichierLocal(fichier.uri, fichier.octets);
  return envoyer(id, jalon, {
    headers: { 'Content-Type': fichier.type, 'X-Nom-Fichier': encodeURIComponent(fichier.nom || 'rendu') },
    body: contenu,
  }, etag);
};

/** Jalon `lien` : corps JSON `{ lien }`, HTTPS seulement. */
export const deposerLien = async (id, jalon, lien, { etag } = {}) => {
  const propre = lienHttps(lien);
  if (!propre) throw new ErreurApi(400, 'Adresse HTTPS invalide', 'LIEN');
  return envoyer(id, jalon, {
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ lien: propre }),
  }, etag);
};
