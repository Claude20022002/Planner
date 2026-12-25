// Rôle : contrôle du PDF du CV avant l'envoi, date du dépôt, clé d'erreur (MOB-22).
import { premiersOctets } from '../apercu/octets';
import { controlerEnvoi, TYPES_CV } from '../apercu/signatures';

export const TAILLE_MAX_CV = 5 * 1024 * 1024;

export const cvDepuisServeur = (fiche) => (fiche?.cv?.depose_le ? { depose_le: fiche.cv.depose_le } : null);

export const dateDepotCv = (iso, langue) => {
  if (!iso) return '';
  const instant = new Date(iso);
  if (Number.isNaN(instant.getTime())) return '';
  const locale = String(langue ?? '').startsWith('en') ? 'en-GB' : 'fr-FR';
  return instant.toLocaleString(locale, { dateStyle: 'long', timeStyle: 'short' });
};

/** Refuse un fichier vide, trop lourd, ou qui n'est pas un PDF. Rend la clé, ou null. */
export const avisFichierCv = async ({ uri, octets, type, nom }) => {
  if (!uri) return 'cvType';
  if (octets === 0) return 'cvVide';
  if (typeof octets === 'number' && octets > TAILLE_MAX_CV) return 'cvTropLourd';
  const mime = String(type ?? '').split(';')[0].trim().toLowerCase();
  if (mime && mime !== 'application/pdf') return 'cvType';
  try {
    const entete = await premiersOctets(uri);
    if (!controlerEnvoi(entete, TYPES_CV, type, nom).ok) return mime === 'application/pdf' ? 'cvSignature' : 'cvType';
  } catch {
    return 'cvType';
  }
  return null;
};

export const deposerCvApresAvis = async (fichier, envoyer) => {
  const avis = await avisFichierCv(fichier);
  if (avis) return { ok: false, avis };
  const resultat = await envoyer(fichier);
  return { ok: true, cv: cvDepuisServeur(resultat) };
};

export const retirerCvPuisRelire = async (retirer, relire) => {
  await retirer();
  return relire();
};

export const cleErreurCv = (erreur) => {
  const statut = erreur?.statut ?? erreur?.status;
  const message = typeof erreur?.message === 'string' ? erreur.message : '';
  if (statut === 413 || /trop volumineux/i.test(message)) return 'cvTropLourd';
  if (statut === 400) {
    if (/vide/i.test(message)) return 'cvVide';
    if (/correspond pas/i.test(message)) return 'cvSignature';
    if (/Format refusé|PDF seulement|illisible/i.test(message)) return 'cvType';
    return 'cvInvalide';
  }
  if (statut === 403) return 'interdit';
  if (erreur?.code === 'RESEAU' || statut === 0) return 'reseau';
  return 'cvEchec';
};
