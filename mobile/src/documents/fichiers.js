import { Platform } from 'react-native';
import { Directory, File, Paths } from 'expo-file-system';
import { fetch as telechargerFlux } from 'expo/fetch';
import * as Network from 'expo-network';
import * as Sharing from 'expo-sharing';
import * as IntentLauncher from 'expo-intent-launcher';
import {
  copieRetenue,
  decider,
  effetAnnulation,
  ficheReprise,
  plageDemandee,
} from './reprise';

/**
 * Documents sur le téléphone : copie lisible dans le cache, morceau `.part` à part.
 * Plages d'au plus 1 Mio, lues en flux (`expo/fetch`) et écrites en ajout.
 * Une coupure garde le morceau. « Annuler » l'efface. La copie lisible n'existe que si la taille est conforme.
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

const nomDe = (fichier) => fichier.uri ?? '';

/** Fichier local d'un document : l'identifiant et la taille changent si le document est remplacé. */
export const fichierLocal = (doc) => new File(dossierCache(), `${doc.id}-${doc.file_size ?? 0}.${formatDe(doc.mime_type).extension}`);

const fichierMorceau = (doc) => new File(dossierCache(), `${doc.id}.part`);

const fichierFiche = (doc) => new File(dossierCache(), `${doc.id}.reprise.json`);

const decrire = (fichier) => ({ nom: nomDe(fichier), existe: Boolean(fichier.exists), taille: fichier.size ?? 0 });

/** Vrai seulement pour la copie lisible. Un `.part` n'est jamais proposé à la lecture. */
export const dejaTelecharge = (doc) => {
  try {
    const lisible = fichierLocal(doc);
    const morceau = fichierMorceau(doc);
    const retenu = copieRetenue(decrire(lisible), decrire(morceau));
    if (!retenu) return null;
    return nomDe(morceau) === retenu.nom ? morceau : lisible;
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

const lireReprise = (doc) => {
  const part = fichierMorceau(doc);
  if (!part.exists || !(part.size > 0)) return { octets: 0, etag: null, incoherent: false };
  const fiche = fichierFiche(doc);
  if (!fiche.exists) return { octets: part.size, etag: null, incoherent: false };
  try {
    const json = JSON.parse(fiche.textSync());
    if (Number(json.octets) !== part.size) return { octets: 0, etag: null, incoherent: true };
    return { octets: part.size, etag: typeof json.etag === 'string' ? json.etag : null, incoherent: false };
  } catch {
    return { octets: 0, etag: null, incoherent: true };
  }
};

/** Octets déjà gardés, pour faire repartir la barre. Zéro si le morceau ne correspond pas à sa fiche. */
export const octetsGardes = (doc) => { try { return lireReprise(doc).octets; } catch { return 0; } };

const ecrireFiche = (doc, etat, taille) => {
  const fiche = fichierFiche(doc);
  if (!fiche.exists) fiche.create();
  fiche.write(JSON.stringify(ficheReprise(etat, taille)));
};

const memoriser = (doc, etag, taille) => {
  const part = fichierMorceau(doc);
  if (!part.exists || !(part.size > 0)) return;
  ecrireFiche(doc, { octets: part.size, etag }, taille);
};

const annoncer = (surProgression, octets, total) => {
  if (!surProgression || !total) return;
  surProgression(Math.min(1, octets / total));
};

const blocEcrit = (value) => (
  value.byteOffset === 0 && value.byteLength === value.buffer.byteLength ? value : new Uint8Array(value)
);

const ecrireCorps = async (fichier, corps, ajout, controle, surRecu) => {
  if (!corps?.getReader) return 0;
  const lecteur = corps.getReader();
  let suite = ajout;
  let recu = 0;
  try {
    for (;;) {
      if (controle.annule) break;
      const { done, value } = await lecteur.read();
      if (done) break;
      if (!value?.byteLength) continue;
      if (!fichier.exists) fichier.create();
      fichier.write(blocEcrit(value), { append: suite });
      suite = true;
      recu += value.byteLength;
      surRecu(recu);
    }
  } finally {
    lecteur.releaseLock?.();
  }
  return recu;
};

const publier = (doc) => {
  const destination = fichierLocal(doc);
  effacerSiPresent(destination);
  fichierMorceau(doc).moveSync(destination);
  effacerSiPresent(fichierFiche(doc));
  return destination;
};

const reprendre = async (doc, obtenirUrl, surProgression, controle) => {
  let etat = lireReprise(doc);
  if (etat.incoherent) {
    effacerMorceau(doc);
    etat = { octets: 0, etag: null };
  }
  const tailleAnnoncee = doc.file_size;
  annoncer(surProgression, etat.octets, Number(tailleAnnoncee) || 0);
  let sansPlage = false;
  let etagNote = etat.etag;
  let url = await obtenirUrl();

  while (!controle.annule) {
    const abandon = new AbortController();
    controle.signal = abandon.signal;
    let reponse;
    try {
      const headers = sansPlage ? undefined : { Range: plageDemandee(etat.octets) };
      reponse = await telechargerFlux(url, { headers, signal: abandon.signal });
    } catch (erreur) {
      if (effetAnnulation(controle.effacer) === 'effacer') effacerMorceau(doc);
      else memoriser(doc, etagNote, tailleAnnoncee);
      if (controle.annule) break;
      throw erreur;
    }
    if (controle.annule) break;

    const entete = {
      octetsGardes: etat.octets,
      etagGarde: etat.etag,
      tailleAnnoncee,
      statut: reponse.status,
      contentRange: reponse.headers.get('content-range'),
      etag: reponse.headers.get('etag'),
    };
    const decision = decider(entete);
    etagNote = decision.etag || etagNote;
    if (decision.action === 'redemander') {
      await reponse.body?.cancel?.();
      url = await obtenirUrl();
      continue;
    }
    if (decision.action === 'effacer') {
      await reponse.body?.cancel?.();
      effacerMorceau(doc);
      etat = { octets: 0, etag: null };
      etagNote = null;
      sansPlage = true;
      url = await obtenirUrl();
      continue;
    }
    if (decision.action === 'erreur') {
      await reponse.body?.cancel?.();
      effacerMorceau(doc);
      throw new Error('taille');
    }

    const ajouter = decision.action === 'ajouter';
    if (!ajouter) {
      effacerMorceau(doc);
      etat = { octets: 0, etag: decision.etag };
    }
    const depart = etat.octets;
    let recu = 0;
    try {
      recu = await ecrireCorps(fichierMorceau(doc), reponse.body, ajouter && depart > 0, controle, (n) => {
        annoncer(surProgression, depart + n, decision.total || Number(tailleAnnoncee) || 0);
      });
    } catch (erreur) {
      if (effetAnnulation(controle.effacer) === 'effacer') effacerMorceau(doc);
      else memoriser(doc, etagNote, tailleAnnoncee);
      if (controle.annule) break;
      throw erreur;
    }
    if (controle.annule) break;

    const apres = decider({ ...entete, octetsGardes: depart, etagGarde: ajouter ? etat.etag : null, tailleCorps: recu });
    if (apres.action === 'erreur' || apres.action === 'effacer') {
      effacerMorceau(doc);
      if (apres.action === 'erreur') throw new Error('taille');
      etat = { octets: 0, etag: null };
      etagNote = null;
      sansPlage = true;
      url = await obtenirUrl();
      continue;
    }
    etat = { octets: apres.octets, etag: apres.etag };
    etagNote = apres.etag;
    if (apres.terminer) return publier(doc);
    ecrireFiche(doc, etat, tailleAnnoncee);
    annoncer(surProgression, etat.octets, apres.total || Number(tailleAnnoncee) || 0);
    sansPlage = false;
  }

  if (effetAnnulation(controle.effacer) === 'effacer') effacerMorceau(doc);
  else memoriser(doc, etagNote, tailleAnnoncee);
  throw new Error('annulé');
};

/** `annuler` efface le morceau. `interrompre` (fermeture) le garde. Un 403 redemande `obtenirUrl`. */
export const telecharger = (doc, obtenirUrl, surProgression) => {
  const controle = { annule: false, effacer: false, signal: null };
  const promesse = reprendre(doc, obtenirUrl, surProgression, controle);
  return {
    promesse,
    annuler: () => {
      controle.annule = true;
      controle.effacer = true;
      controle.signal?.abort();
    },
    interrompre: () => {
      controle.annule = true;
      controle.signal?.abort();
    },
  };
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
