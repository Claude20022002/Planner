import { Platform } from 'react-native';
import { Directory, File, Paths } from 'expo-file-system';
import { fetch as demanderFlux } from 'expo/fetch';
import * as Network from 'expo-network';
import * as Sharing from 'expo-sharing';
import * as IntentLauncher from 'expo-intent-launcher';
import { decider, ficheReprise, plageDemandee, RELANCES_MAX, repriseValide } from './reprise';

/**
 * Documents sur le téléphone : copie lisible dans le cache, morceau `.part` et sa fiche à part (COU-05 N3).
 * Requêtes Range d'au plus 1 Mio, lues en flux (`expo/fetch`) et écrites en ajout au fur et à mesure.
 * Une coupure garde le morceau, « Annuler » l'efface ; la copie lisible n'existe que complète.
 */

/** Au-delà, l'étudiant confirme avant de télécharger sur les données mobiles. */
export const SEUIL_CONFIRMATION_OCTETS = 10 * 1024 * 1024;

const FORMATS = [
  { test: (m) => m.includes('pdf'), format: 'PDF', extension: 'pdf', lecture: 'pdf' },
  { test: (m) => m.startsWith('image/png'), format: 'PNG', extension: 'png', lecture: 'image' },
  { test: (m) => m.startsWith('image/jpeg'), format: 'JPG', extension: 'jpg', lecture: 'image' },
  { test: (m) => m.startsWith('image/webp'), format: 'WEBP', extension: 'webp', lecture: 'image' },
  { test: (m) => m.includes('presentation') || m.includes('powerpoint'), format: 'PPTX', extension: 'pptx', lecture: 'externe' },
  { test: (m) => m.includes('spreadsheet') || m.includes('excel'), format: 'XLSX', extension: 'xlsx', lecture: 'externe' },
  { test: (m) => m.includes('word') || m.includes('opendocument.text'), format: 'DOCX', extension: 'docx', lecture: 'externe' },
  { test: (m) => m.includes('zip'), format: 'ZIP', extension: 'zip', lecture: 'externe' },
  { test: (m) => m.startsWith('text/'), format: 'TXT', extension: 'txt', lecture: 'externe' },
];

/** Format affiché, extension du fichier local et mode de lecture (pdf, image ou externe). */
export const formatDe = (mime) => {
  const m = String(mime ?? '').toLowerCase();
  return FORMATS.find((f) => f.test(m)) ?? { format: 'FICHIER', extension: 'bin', lecture: 'externe' };
};

export const formatTaille = (octets) => {
  if (!octets) return '';
  return octets >= 1048576 ? `${(octets / 1048576).toFixed(1).replace('.', ',')} Mo` : `${Math.max(1, Math.round(octets / 1024))} Ko`;
};

const dossierCache = () => {
  const dossier = new Directory(Paths.cache, 'bibliotheque');
  if (!dossier.exists) dossier.create({ intermediates: true });
  return dossier;
};

/** Le dossier du document : `cache/bibliotheque`, ou celui que fournit `doc.dossier()` (aperçu isolé, avenant 6). */
const dossierDe = (doc) => (typeof doc.dossier === 'function' ? doc.dossier() : dossierCache());

/** Efface les copies, `.part` et fiches de reprise : à la déconnexion, téléphone prêté ou partagé (avenant 6, lot 13l). */
export const viderCopiesDocuments = () => {
  try {
    const dossier = new Directory(Paths.cache, 'bibliotheque');
    if (dossier.exists) dossier.delete();
  } catch {
    // rien à effacer
  }
};

/** Fichier local d'un document : l'identifiant et la taille changent si le document est remplacé. */
export const fichierLocal = (doc) => new File(dossierDe(doc), `${doc.id}-${doc.file_size ?? 0}.${formatDe(doc.mime_type).extension}`);

const fichierMorceau = (doc) => new File(dossierDe(doc), `${doc.id}.part`);
const fichierFiche = (doc) => new File(dossierDe(doc), `${doc.id}.reprise.json`);

/** La copie lisible, si elle est là ; jamais le `.part`, même non vide. */
export const dejaTelecharge = (doc) => {
  try {
    const fichier = fichierLocal(doc);
    return fichier.exists && (fichier.size ?? 0) > 0 ? fichier : null;
  } catch {
    return null;
  }
};

const effacerSiPresent = (fichier) => {
  try {
    if (fichier.exists) fichier.delete();
  } catch {
    // rien à nettoyer
  }
};

const effacerMorceau = (doc) => {
  effacerSiPresent(fichierMorceau(doc));
  effacerSiPresent(fichierFiche(doc));
};

const VIDE = { octets: 0, etag: null };

/** Ce qu'on peut reprendre du `.part`, d'après sa fiche ; `{ octets: 0 }` sinon. Ne modifie rien. */
const lireReprise = (doc) => {
  const morceau = fichierMorceau(doc);
  if (!morceau.exists) return VIDE;
  const fiche = fichierFiche(doc);
  let notes = null;
  try {
    notes = fiche.exists ? JSON.parse(fiche.textSync()) : null;
  } catch {
    notes = null;
  }
  return repriseValide(notes, morceau.size ?? 0, doc.file_size) ?? VIDE;
};

/** Octets déjà gardés, pour faire repartir la barre du pourcentage gardé. */
export const octetsGardes = (doc) => {
  try {
    return lireReprise(doc).octets;
  } catch {
    return 0;
  }
};

const ecrireFiche = async (doc, etat) => {
  // SDK 58 : File.write est async (writeSync pour l'ancien comportement).
  await fichierFiche(doc).write(JSON.stringify(ficheReprise(etat, doc.file_size)));
};

const annoncer = (surProgression, octets, total) => {
  if (surProgression && total > 0) surProgression(Math.min(1, octets / total));
};

/** Une vue qui couvre tout son tampon : `write` lit le tampon entier sur certaines plateformes. */
const bloc = (value) => (value.byteOffset === 0 && value.byteLength === value.buffer.byteLength ? value : new Uint8Array(value));

/** Écrit le corps morceau par morceau, en ajout ; rien n'est gardé en mémoire d'une lecture à l'autre. */
const ecrireCorps = async (fichier, corps, ajout, surRecu) => {
  if (!corps?.getReader) return 0;
  const lecteur = corps.getReader();
  let suite = ajout;
  let recu = 0;
  try {
    for (;;) {
      const { done, value } = await lecteur.read();
      if (done) return recu;
      if (!value?.byteLength) continue;
      await fichier.write(bloc(value), { append: suite });
      suite = true;
      recu += value.byteLength;
      surRecu(recu);
    }
  } finally {
    lecteur.releaseLock?.();
  }
};

/** Déplace le `.part` vers la copie lisible, seulement si sa taille sur le disque est celle attendue. */
const publier = (doc, total) => {
  const morceau = fichierMorceau(doc);
  if ((morceau.size ?? 0) !== total) throw new Error('taille');
  const destination = fichierLocal(doc);
  effacerSiPresent(destination);
  morceau.moveSync(destination);
  effacerSiPresent(fichierFiche(doc));
  return destination;
};

const lacher = async (reponse) => {
  try {
    await reponse.body?.cancel?.();
  } catch {
    // corps déjà fermé
  }
};

/**
 * En-têtes d'une demande : ceux de la session (`entetes`, relus à chaque fois), la plage, et `If-Range`
 * quand la source le sert (`siPlage`, fichiers d'un événement) et qu'un ETag est gardé.
 */
const entetesDe = (options, etat, sansPlage) => ({
  ...(options.entetes?.() ?? {}),
  ...(sansPlage ? {} : { Range: plageDemandee(etat.octets) }),
  ...(options.siPlage && !sansPlage && etat.octets > 0 && etat.etag ? { 'If-Range': etat.etag } : {}),
});

const transferer = async (doc, obtenirUrl, surProgression, controle, options) => {
  let etat = lireReprise(doc);
  if (etat.octets === 0) effacerMorceau(doc);
  const total = () => Number(doc.file_size) || 0;
  annoncer(surProgression, etat.octets, total());
  let url = await obtenirUrl();
  let sansPlage = false;
  let relances = 0;
  let renouvele = false;

  while (!controle.annule) {
    if (relances > RELANCES_MAX) throw new Error('relances');
    const abandon = new AbortController();
    controle.abandon = abandon;
    const reponse = await demanderFlux(url, { headers: entetesDe(options, etat, sansPlage), signal: abandon.signal });
    if (controle.annule) break;
    // Jeton expiré pendant une longue coupure : renouvelé une fois, puis la même demande repart (question 4)
    if (reponse.status === 401 && options.renouveler && !renouvele) {
      renouvele = true;
      await lacher(reponse);
      if (await options.renouveler()) continue;
      throw new Error('statut 401');
    }
    const entete = {
      octetsGardes: etat.octets,
      etagGarde: etat.etag,
      tailleAnnoncee: doc.file_size,
      statut: reponse.status,
      contentRange: reponse.headers.get('content-range'),
      etag: reponse.headers.get('etag'),
    };
    const avant = decider(entete);
    if (avant.action !== 'ajouter' && avant.action !== 'remplacer') await lacher(reponse);
    if (avant.action === 'redemander') {
      relances += 1;
      url = await obtenirUrl();
      continue;
    }
    if (avant.action === 'recommencer') {
      relances += 1;
      effacerMorceau(doc);
      etat = VIDE;
      sansPlage = true;
      continue;
    }
    if (avant.action === 'erreur') {
      effacerMorceau(doc);
      throw new Error('taille');
    }
    if (avant.action === 'echec') throw new Error(`statut ${reponse.status}`);

    // ajouter à la suite, ou remplacer par le fichier entier ; la fiche est écrite avant le corps,
    // pour qu'une coupure ou une fermeture laisse un `.part` qu'on sait reprendre
    const ajout = avant.action === 'ajouter';
    if (!ajout) effacerMorceau(doc);
    const depart = ajout ? etat.octets : 0;
    await ecrireFiche(doc, { octets: depart, etag: avant.etag });
    const recu = await ecrireCorps(fichierMorceau(doc), reponse.body, depart > 0, (n) => annoncer(surProgression, depart + n, avant.total || total()));
    if (controle.annule) break;

    const apres = decider({ ...entete, octetsGardes: depart, etagGarde: ajout ? etat.etag : null, tailleCorps: recu });
    if (apres.action === 'erreur') {
      effacerMorceau(doc);
      throw new Error('taille');
    }
    if (apres.action === 'recommencer') {
      relances += 1;
      effacerMorceau(doc);
      etat = VIDE;
      sansPlage = true;
      continue;
    }
    if (apres.terminer) return publier(doc, apres.total);
    relances = apres.octets > depart ? 0 : relances + 1;
    etat = { octets: apres.octets, etag: apres.etag };
    await ecrireFiche(doc, etat);
    sansPlage = false;
  }
  throw new Error('annulé');
};

/**
 * Télécharge le document dans le cache, avec la progression (0 à 1). `obtenirUrl` rend une adresse
 * signée neuve (route d'ouverture) : au premier essai et après un `403`. `annuler` efface le morceau,
 * `interrompre` (fermeture de la fiche) le garde, comme une coupure. `options` (avenant 6) : `entetes`,
 * `siPlage` et `renouveler`, pour les fichiers servis par Planner avec la session.
 */
export const telecharger = (doc, obtenirUrl, surProgression, options = {}) => {
  const controle = { annule: false, effacer: false, abandon: null };
  const promesse = transferer(doc, obtenirUrl, surProgression, controle, options).catch((erreur) => {
    if (controle.effacer) effacerMorceau(doc);
    throw controle.annule ? new Error('annulé') : erreur;
  });
  const arreter = (effacer) => {
    controle.annule = true;
    controle.effacer = effacer;
    controle.abandon?.abort();
  };
  return { promesse, annuler: () => arreter(true), interrompre: () => arreter(false) };
};

/** Vrai sur les données mobiles (la confirmation des gros fichiers ne gêne pas en Wi-Fi). */
export const surDonneesMobiles = async () => {
  try {
    return (await Network.getNetworkStateAsync()).type === Network.NetworkStateType.CELLULAR;
  } catch {
    return false;
  }
};

/** Ouvre le fichier avec une autre application (Word, PowerPoint, lecteur PDF…). */
export const ouvrirAvec = async (fichier, mime) => {
  if (Platform.OS === 'android') {
    try {
      // FLAG_GRANT_READ_URI_PERMISSION : l'application choisie peut lire le fichier du cache
      await IntentLauncher.startActivityAsync('android.intent.action.VIEW', { data: fichier.contentUri, flags: 1, type: mime || '*/*' });
      return;
    } catch {
      // aucune application ne sait l'ouvrir : on propose le partage
    }
  }
  if (await Sharing.isAvailableAsync()) await Sharing.shareAsync(fichier.uri, { mimeType: mime || undefined });
};
