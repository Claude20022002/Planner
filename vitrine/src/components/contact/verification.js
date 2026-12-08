// Vérification des champs du formulaire de contact (VIT-02, lot 1) : fonctions pures, sans DOM, testées seules
// (tests/formulaire-contact.test.js). Elles disent quelle erreur montrer ; le composant l'écrit sous le champ (RI-31).

/** Champs vérifiés, dans l'ordre du formulaire : le premier en erreur reçoit le focus à l'envoi */
export const CHAMPS = ['nom', 'email', 'motif', 'message', 'consentement'];

/**
 * Clé du texte d'erreur d'un champ (formulaire.erreurs.<clé>), ou null s'il est bon.
 * etat : { valeur, coche (case), formatFaux (e-mail mal formé, d'après le navigateur) }
 */
export const cleErreur = (champ, { valeur = '', coche = false, formatFaux = false } = {}) => {
  const vide = !String(valeur ?? '').trim();
  switch (champ) {
    case 'nom': return vide ? 'nom' : null;
    case 'email': return vide ? 'emailVide' : (formatFaux ? 'emailFaux' : null);
    case 'motif': return vide ? 'motif' : null;
    case 'message': return vide ? 'message' : null;
    case 'consentement': return coche ? null : 'consentement';
    default: return null;
  }
};
