// Rôle : copie d'un étudiant lue par l'enseignant (MOB-16, lot 5b) : jamais ouverte dans le navigateur ; téléchargée par le moteur de reprise dans le dossier isolé de l'aperçu (école, compte, vidé à la déconnexion), puis lue dans l'écran où elle se note.
import { dossierApercu } from '../../apercu/dossier';
import { dejaTelecharge, telecharger } from '../../documents/fichiers';
import { lienCopie } from './api';

/** La copie vue par le moteur : `cache/apercu/<école>/<compte>/devoir-<id>-copie-<étudiant>-<taille>.<ext>`. */
const docCopie = (idDevoir, idUser, taille, mime) => ({
  id: `devoir-${idDevoir}-copie-${idUser}`,
  file_size: Number(taille) || null,
  mime_type: mime || null,
  dossier: dossierApercu,
});

/** La copie déjà gardée, ou null : une copie remplacée (autre taille) n'ouvre pas l'ancienne. */
export const copieEtudiantGardee = (idDevoir, idUser, taille, mime) => dejaTelecharge(docCopie(idDevoir, idUser, taille, mime));

/** Téléchargement par le lien signé de la copie (https seulement), avec reprise. */
export const telechargerCopieEtudiant = (idDevoir, idUser, taille, mime, surProgression) =>
  telecharger(docCopie(idDevoir, idUser, taille, mime), async () => {
    const url = (await lienCopie(idDevoir, idUser))?.url;
    if (typeof url !== 'string' || !url.startsWith('https://')) throw new Error('lien');
    return url;
  }, surProgression);
