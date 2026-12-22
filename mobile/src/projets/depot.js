// Rôle : dépôt d'un rendu de projet (MOB-21, lot A1) : choix du fichier ou de la photo, lecture de l'ETag, envoi PUT avec le contrat de VSC-15b. Le serveur décide des droits.
import * as DocumentPicker from 'expo-document-picker';
import { File, UploadType } from 'expo-file-system';
import * as Network from 'expo-network';
import { apiPlanner, configurationSure } from '../config';
import { ErreurApi, entetesAuthentifies, planner, renouvelerJetons } from '../api/client';
import { lireFichierLocal } from '../justificatifs/lecture';
import { ChoixRefuse, choisirPhoto, effacerCopie, prendrePhoto } from '../justificatifs/depot';
import { poidsLisible } from '../justificatifs/regles';

export { ChoixRefuse, effacerCopie, poidsLisible };

/** Plafond du serveur pour un rendu (VSC-15b) : 20 Mio. */
export const TAILLE_MAX_OCTETS = 20 * 1024 * 1024;
/** RI-35 : progression et « Arrêter » après 10 s d'envoi. */
export const DELAI_ARRET_MS = 10_000;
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
const PAR_STATUT = { 400: 'refuse', 403: 'interdit', 409: 'clos', 412: 'version', 413: 'tropLourd', 415: 'typeRefuse', 428: 'version', 503: 'occupe' };

const erreurReseau = () => new ErreurApi(0, 'Réseau indisponible', 'RESEAU');
const erreurArret = () => new ErreurApi(0, 'Envoi arrêté', 'ARRET');
const adresse = (id, jalon) => `${apiPlanner()}/projets-filiere/${encodeURIComponent(id)}/jalons/${encodeURIComponent(jalon)}/mon-rendu`;
const condition = (etag) => (etag ? { 'If-Match': etag } : { 'If-None-Match': '*' });
const lireEntete = (headers, nom) => {
  if (!headers) return null;
  if (typeof headers.get === 'function') return headers.get(nom);
  const cle = Object.keys(headers).find((k) => k.toLowerCase() === nom.toLowerCase());
  return cle ? headers[cle] : null;
};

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
  if (erreur?.code === 'ARRET') return 'arrete';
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

const commeReponse = (resultat) => ({
  status: resultat.status,
  ok: resultat.status >= 200 && resultat.status < 300,
  headers: { get: (nom) => lireEntete(resultat.headers, nom) },
  text: async () => resultat.body ?? '',
});

const avecDelai = async (signalUtilisateur, travail) => {
  if (!configurationSure()) throw new ErreurApi(0, 'Configuration non sécurisée', 'CONFIG_HTTP');
  if (signalUtilisateur?.aborted) throw erreurArret();
  const controleur = new AbortController();
  const relayer = () => controleur.abort();
  signalUtilisateur?.addEventListener('abort', relayer);
  const minuterie = setTimeout(relayer, DELAI_MS);
  try {
    return await travail(controleur.signal);
  } catch (erreur) {
    if (signalUtilisateur?.aborted) throw erreurArret();
    if (erreur instanceof ErreurApi) throw erreur;
    throw erreurReseau();
  } finally {
    clearTimeout(minuterie);
    signalUtilisateur?.removeEventListener('abort', relayer);
  }
};

const fetchSur = (url, options) => avecDelai(options.signal, (signal) => fetch(url, { ...options, signal }));

/** `File.upload` d'Expo donne les octets partis. S'il manque, l'envoi passe par fetch, sans pourcentage. */
const televerser = async (url, fichier, headers, { signal, surProgression } = {}) => {
  let local = null;
  try {
    local = new File(fichier.uri);
  } catch {
    local = null;
  }
  if (local && typeof local.upload === 'function') {
    return avecDelai(signal, async (interne) => {
      let vu = false;
      const resultat = await local.upload(url, {
        httpMethod: 'PUT',
        uploadType: UploadType.BINARY_CONTENT,
        headers,
        mimeType: fichier.type,
        signal: interne,
        onProgress: ({ bytesSent, totalBytes }) => {
          vu = true;
          const pourcent = totalBytes > 0 ? Math.min(100, Math.floor((100 * bytesSent) / totalBytes)) : null;
          surProgression?.({ octets: bytesSent, pourcent });
        },
      });
      if (!vu) surProgression?.({ octets: fichier.octets ?? 0, pourcent: null });
      return commeReponse(resultat);
    });
  }
  const contenu = await lireFichierLocal(fichier.uri, fichier.octets);
  surProgression?.({ octets: fichier.octets ?? 0, pourcent: null });
  return fetchSur(url, { method: 'PUT', headers, body: contenu, signal });
};

const avecJeton = async (faire) => {
  const reponse = await faire();
  if (reponse.status !== 401) return reponse;
  if (!(await renouvelerJetons())) return reponse;
  return faire();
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
  return { etat: donnees?.etat, peut_rendre: donnees?.peut_rendre === true, rendu: donnees?.rendu ?? null, etag: lireEntete(reponse.headers, 'ETag') };
};

const conclure = async (reponse) => {
  if (!reponse.ok) throw await lireErreur(reponse);
  return { rendu: await lireCorps(reponse), etag: lireEntete(reponse.headers, 'ETag') };
};

/** Premier dépôt : `If-None-Match: *`. Remplacement : `If-Match` avec l'ETag lu. */
export const deposerFichier = async (id, jalon, fichier, { etag, signal, surProgression } = {}) => {
  await lireFichierLocal(fichier.uri, fichier.octets);
  const headers = {
    Accept: 'application/json', ...entetesAuthentifies(),
    'Content-Type': fichier.type, 'X-Nom-Fichier': encodeURIComponent(fichier.nom || 'rendu'), ...condition(etag),
  };
  return conclure(await avecJeton(() => televerser(adresse(id, jalon), fichier, headers, { signal, surProgression })));
};

/** Jalon `lien` : corps JSON `{ lien }`, HTTPS seulement. */
export const deposerLien = async (id, jalon, lien, { etag, signal } = {}) => {
  const propre = lienHttps(lien);
  if (!propre) throw new ErreurApi(400, 'Adresse HTTPS invalide', 'LIEN');
  const headers = { Accept: 'application/json', ...entetesAuthentifies(), 'Content-Type': 'application/json', ...condition(etag) };
  return conclure(await avecJeton(() => fetchSur(adresse(id, jalon), {
    method: 'PUT', headers, body: JSON.stringify({ lien: propre }), signal,
  })));
};
