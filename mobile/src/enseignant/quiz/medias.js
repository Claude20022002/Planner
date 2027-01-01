// Rôle : les images des questions, depuis le téléphone (MOB-29, étape 1) : prises, choisies ou déjà déposées, réduites en JPEG, puis envoyées telles quelles à la route du Studio. Le serveur revérifie tout.
import { File } from 'expo-file-system';
import { ErreurApi, entetesAuthentifies, planner, renouvelerJetons } from '../../api/client';
import envoyerFichier from '../../api/envoiFichier';
import { apiPlanner, configurationSure } from '../../config';
import { effacerCopie } from '../../fichiers/copies';
import { choisirPhoto, ChoixRefuse, prendrePhoto } from '../../justificatifs/depot';
import { PhotoTropLourde } from '../../stage/photo';

const CHEMIN = '/studio-quiz/medias';
const NOM = 'image.jpg';
export const DESCRIPTION_MAX = 500;

/** Tous les médias du prof, du plus récent au plus ancien : images, sons et vidéos. */
export const listerMedias = async () => {
  const lu = await planner(CHEMIN);
  return Array.isArray(lu?.medias) ? lu.medias : [];
};

/** La description vaut pour ce média dans toutes les questions qui le montrent. */
export const decrireMedia = (idMedia, description) => planner(`${CHEMIN}/${encodeURIComponent(idMedia)}`, { method: 'PUT', body: { description } });

/** Source du composant Image : l'adresse est protégée, le jeton part avec elle. */
export const sourceMedia = (idMedia) => ({ uri: `${apiPlanner()}${CHEMIN}/${encodeURIComponent(idMedia)}/contenu`, headers: entetesAuthentifies() });

const SOURCES = { appareil: prendrePhoto, galerie: choisirPhoto };

/** L'image réduite `{ uri, type, octets }`, ou null si le prof renonce. Un refus lève une erreur que `cleRefus` sait dire. */
export const obtenirImage = (source) => SOURCES[source]();

/**
 * Envoie l'image et rend le média créé. La copie locale est effacée dans tous les cas.
 * Un jeton expiré est renouvelé, puis l'envoi est rejoué une fois.
 */
export const envoyerImage = async (image, { signal, surProgression } = {}) => {
  try {
    if (!configurationSure()) throw new ErreurApi(0, 'Configuration non sécurisée', 'CONFIG_HTTP');
    const contenu = new Uint8Array(await new File(image.uri).bytes().catch(() => []));
    if (!contenu.length) throw new ErreurApi(0, 'Fichier illisible', 'LECTURE');
    const partir = () => envoyerFichier({
      url: `${apiPlanner()}${CHEMIN}?nom=${encodeURIComponent(NOM)}`,
      methode: 'POST',
      entetes: { ...entetesAuthentifies(), Accept: 'application/json', 'Content-Type': image.type },
      contenu,
      signal,
      surProgression,
    }).catch(() => { throw new ErreurApi(0, 'Envoi interrompu', signal?.aborted ? 'ARRETE' : 'RESEAU'); });
    let reponse = await partir();
    if (reponse.statut === 401 && (await renouvelerJetons())) reponse = await partir();
    if (!reponse.ok) throw new ErreurApi(reponse.statut, '', reponse.code);
    if (!reponse.donnees?.id_media) throw new ErreurApi(reponse.statut, '', 'REPONSE');
    return reponse.donnees;
  } finally {
    effacerCopie(image.uri);
  }
};

/** La phrase d'un refus propre aux images, ou null : le refus se dit alors comme les autres. */
export const cleRefus = (erreur) => {
  if (erreur instanceof ChoixRefuse) return 'app.quizProf.media.appareilRefuse';
  if (erreur instanceof PhotoTropLourde || (erreur?.statut === 413 && erreur.code !== 'QUOTA_MEDIAS')) return 'app.quizProf.media.lourde';
  if (erreur?.code === 'QUOTA_MEDIAS') return 'app.quizProf.media.plein';
  if (erreur?.code === 'LECTURE') return 'app.quizProf.media.illisible';
  return null;
};
