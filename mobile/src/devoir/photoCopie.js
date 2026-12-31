// Rôle : la photo d'une copie écrite à la main : prise ou choisie, réduite en JPEG sur le téléphone, puis contrôlée comme un fichier.
import { premiersOctets } from '../apercu/octets';
import { effacerCopie } from '../fichiers/copies';
import { choisirPhoto, ChoixRefuse, prendrePhoto } from '../justificatifs/depot';
import { PhotoTropLourde } from '../stage/photo';
import { jugerCopie } from './copie';

const NOM = 'copie.jpg';

const raisonDe = (erreur) => {
  if (erreur instanceof ChoixRefuse) return 'appareil';
  return erreur instanceof PhotoTropLourde ? 'lourde' : 'photo';
};

const photographier = async (ouvrir) => {
  let photo = null;
  try {
    photo = await ouvrir();
    if (!photo) return { ok: false, raison: 'annule' };
    const verdict = jugerCopie(await premiersOctets(photo.uri), photo.type, NOM);
    if (verdict.ok) return { ok: true, uri: photo.uri, nom: NOM, mime: photo.type, taille: photo.octets };
    effacerCopie(photo.uri);
    return { ok: false, raison: 'signature' };
  } catch (erreur) {
    effacerCopie(photo?.uri);
    return { ok: false, raison: raisonDe(erreur) };
  }
};

/** Même réponse que `choisirCopie`. Raisons d'un refus : annule, appareil (autorisation refusée), lourde, photo, signature. */
export const prendrePhotoCopie = () => photographier(prendrePhoto);
export const choisirPhotoCopie = () => photographier(choisirPhoto);
