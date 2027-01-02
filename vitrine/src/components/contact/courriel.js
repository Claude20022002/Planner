// Composition de l'e-mail du formulaire de contact (VIT-02, lot 1) : fonctions pures, sans DOM, testées seules
// (tests/formulaire-contact.test.js). Le site n'envoie rien : l'adresse mailto: ouvre la messagerie du visiteur.

/** Longueur maximale du message : une adresse mailto: trop longue échoue dans certaines messageries */
export const LONGUEUR_MAX = 2000;

/** Sujet qui ne prépare aucun e-mail : la faille passe par le signalement privé de GitHub (SECURITY.md) */
export const MOTIF_FAILLE = 'faille';

/** Remplit le modèle du corps ({nom}, {email}, {message}) ; le message est coupé à LONGUEUR_MAX */
export const remplirCorps = (modele, { nom, email, message }) => modele
  .replace('{nom}', String(nom ?? '').trim())
  .replace('{email}', String(email ?? '').trim())
  .replace('{message}', String(message ?? '').trim().slice(0, LONGUEUR_MAX));

/**
 * Adresse mailto: prête à ouvrir, ou null pour le motif « faille » ou un motif inconnu.
 * reglages : { email, objets: { motif: objet }, corps: modèle } ; champs : { motif, nom, email, message }
 */
export const composerMailto = (reglages, champs) => {
  if (champs.motif === MOTIF_FAILLE) return null;
  const objet = reglages.objets?.[champs.motif];
  if (!objet) return null;
  const corps = remplirCorps(reglages.corps, champs);
  return `mailto:${reglages.email}?subject=${encodeURIComponent(objet)}&body=${encodeURIComponent(corps)}`;
};
