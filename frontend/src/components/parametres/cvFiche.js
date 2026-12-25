/** Contrôle du PDF du CV avant l'envoi, et clé du message d'un refus (MOB-22). */

export const TAILLE_MAX_CV = 5 * 1024 * 1024;

const SIGNATURE_PDF = /^%PDF-[12]\.\d/;

const typeDe = (fichier) => String(fichier?.type ?? '').split(';')[0].trim().toLowerCase();

/** Lit les 8 premiers octets pour la signature `%PDF-1.` ou `%PDF-2.`. */
const signaturePdf = async (fichier) => {
  const octets = new Uint8Array(await fichier.slice(0, 8).arrayBuffer());
  return SIGNATURE_PDF.test(String.fromCharCode(...octets));
};

/**
 * Refuse avant l'envoi : vide, pas un PDF, trop lourd, ou signature fausse.
 * Rend la clé d'erreur, ou null si le fichier peut partir.
 */
export const avisFichierCv = async (fichier) => {
  if (!fichier || !fichier.size) return 'cvVide';
  if (fichier.size > TAILLE_MAX_CV) return 'cvTropLourd';
  const type = typeDe(fichier);
  if (type && type !== 'application/pdf') return 'cvType';
  try {
    if (!(await signaturePdf(fichier))) return type === 'application/pdf' ? 'cvSignature' : 'cvType';
  } catch {
    return 'cvType';
  }
  return null;
};

/** Envoie seulement si le navigateur accepte le fichier. `envoyer` n'est pas appelé sinon. */
export const deposerCvApresAvis = async (fichier, envoyer) => {
  const avis = await avisFichierCv(fichier);
  if (avis) return { ok: false, avis };
  const resultat = await envoyer(fichier);
  return { ok: true, cv: resultat?.cv ?? null };
};

/** Retire le CV, puis relit la fiche comme le demande le contrat. */
export const retirerCvPuisRelire = async (retirer, relire) => {
  await retirer();
  return relire();
};

/** Date du dernier dépôt, ou chaîne vide. */
export const dateDepotCv = (iso, langue) => {
  if (!iso) return '';
  const instant = new Date(iso);
  if (Number.isNaN(instant.getTime())) return '';
  const locale = String(langue ?? '').startsWith('en') ? 'en-GB' : String(langue ?? '').startsWith('ar') ? 'ar' : 'fr-FR';
  return instant.toLocaleString(locale, { dateStyle: 'long', timeStyle: 'short' });
};

/** Clé de traduction d'un refus 400 ou 413 du dépôt de CV. */
export const cleErreurCv = (erreur) => {
  const statut = erreur?.status;
  const message = erreur?.response?.data?.message || erreur?.message || '';
  if (statut === 413 || /trop volumineux/i.test(message)) return 'cvTropLourd';
  if (statut === 400) {
    if (/vide/i.test(message)) return 'cvVide';
    if (/correspond pas/i.test(message)) return 'cvSignature';
    if (/Format refusé|PDF seulement|illisible/i.test(message)) return 'cvType';
    return 'cvInvalide';
  }
  if (statut === 403) return 'interdit';
  if (statut === 0 || erreur?.isConnectionError) return 'reseau';
  return 'cvEchec';
};
