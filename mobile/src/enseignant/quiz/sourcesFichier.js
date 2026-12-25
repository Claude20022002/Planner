// Rôle : sources de l'IA tirées d'un fichier (MOB-23 lot 5) : un support d'une classe ou un fichier du téléphone, envoyés tels quels à la route du serveur (chef, Q5, 25 déc.).
import * as DocumentPicker from 'expo-document-picker';
import { File } from 'expo-file-system';
import { ErreurApi, entetesAuthentifies, renouvelerJetons } from '../../api/client';
import { lienSupport } from '../../api/donnees';
import { dossierApercu } from '../../apercu/dossier';
import { apiPlanner, configurationSure } from '../../config';
import { fichierLocal, telecharger } from '../../documents/fichiers';
import { lireFichierLocal } from '../../justificatifs/lecture';
import { NOMBRE_DEFAUT, langueIa } from './generation';

/** Ce que la route du serveur lit : PDF, Word et PowerPoint, 20 Mo au plus. */
export const TYPES_ACCEPTES = [
  'application/pdf',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  'application/vnd.openxmlformats-officedocument.presentationml.presentation',
];
export const TAILLE_MAX = 20 * 1024 * 1024;

export const supportAccepte = (s) => Boolean(s) && s.type !== 'lien' && TYPES_ACCEPTES.includes(s.type_mime) && (!s.taille || s.taille <= TAILLE_MAX);

/** Les supports d'une classe que l'IA sait lire, avec le titre de leur section. */
export const supportsLisibles = (espace) =>
  (espace?.sections ?? []).flatMap((section) => (section.supports ?? []).filter(supportAccepte).map((s) => ({ ...s, section: section.titre ?? '' })));

/** Un fichier du téléphone, ou null si l'enseignant renonce. */
export const choisirFichierIa = async () => {
  const choix = await DocumentPicker.getDocumentAsync({ type: TYPES_ACCEPTES, copyToCacheDirectory: true, multiple: false });
  if (choix.canceled || !choix.assets?.length) return null;
  const a = choix.assets[0];
  return { uri: a.uri, nom: a.name || 'support.pdf', type: a.mimeType || 'application/pdf', octets: a.size || 0 };
};

const envoyer = (url, contenu, type) =>
  fetch(url, { method: 'POST', headers: { ...entetesAuthentifies(), Accept: 'application/json', 'Content-Type': type }, body: contenu });

/** Envoie le fichier tel quel (corps brut) à la route de génération, comme le site ; rend { id_questionnaire }. */
export const lancerSurFichier = async ({ uri, type, nom, octets }, { nombre = NOMBRE_DEFAUT, difficulte = 'application', langue = 'fr' } = {}) => {
  if (!configurationSure()) throw new ErreurApi(0, 'Configuration non sécurisée', 'CONFIG_HTTP');
  if (!TYPES_ACCEPTES.includes(type)) throw new ErreurApi(415, 'Type de fichier refusé', 'TYPE_REFUSE');
  if (octets > TAILLE_MAX) throw new ErreurApi(413, 'Fichier trop volumineux (20 Mo au plus)');
  const contenu = await lireFichierLocal(uri, octets);
  const p = new URLSearchParams({ nombre: String(nombre), difficulte, langue: langueIa(langue), ...(nom ? { nom } : {}) });
  const url = `${apiPlanner()}/studio-quiz/ia/generations?${p}`;
  let reponse = await envoyer(url, contenu, type).catch(() => null);
  if (reponse?.status === 401 && (await renouvelerJetons())) reponse = await envoyer(url, contenu, type).catch(() => null);
  if (!reponse) throw new ErreurApi(0, 'Réseau indisponible', 'RESEAU');
  const donnees = await reponse.json().catch(() => null);
  if (!reponse.ok) throw new ErreurApi(reponse.status, donnees?.message, donnees?.code);
  return donnees;
};

/** Le support vu par le moteur de téléchargement : la copie va dans le dossier isolé de l'aperçu (école, compte), comme projets/fichiers.js. */
const docSupport = (s) => ({ id: `ia-support-${s.id_support}`, file_size: Number(s.taille) || null, mime_type: s.type_mime, dossier: dossierApercu });

/** Efface la copie, le morceau `.part` et sa fiche (noms du moteur de documents/fichiers.js). */
const effacerCopie = (doc) => {
  const fichiers = [() => fichierLocal(doc), () => new File(dossierApercu(), `${doc.id}.part`), () => new File(dossierApercu(), `${doc.id}.reprise.json`)];
  for (const fichier of fichiers) {
    try {
      const f = fichier();
      if (f.exists) f.delete();
    } catch {
      // rien à effacer
    }
  }
};

/**
 * Un support déposé dans une classe : téléchargé d'abord dans le cache par le moteur existant (lien signé
 * neuf à chaque essai), puis la copie locale est envoyée comme un fichier ; elle est effacée ensuite, même en cas d'échec.
 */
export const lancerSurSupport = async (support, reglages) => {
  if (!supportAccepte(support)) throw new ErreurApi(415, 'Support non lisible par l’IA', 'TYPE_REFUSE');
  const doc = docSupport(support);
  try {
    const copie = await telecharger(doc, () => lienSupport(support.id_support)).promesse;
    return await lancerSurFichier({ uri: copie.uri, type: support.type_mime, nom: support.titre, octets: copie.size ?? support.taille ?? 0 }, reglages);
  } finally {
    effacerCopie(doc);
  }
};
