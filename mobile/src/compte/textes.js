// Rôle : phrases du Compte ajoutées par la reprise visuelle. Français, puis anglais sur le même sens.
/** Choisit le paquet selon la langue de l'écran. */
export const textesCompte = (langue) => ((langue || '').startsWith('en') ? en : fr);

const fr = {
  motDePasseAide: 'Choisissez un nouveau mot de passe.',
  surLeWeb: 'Sur le web',
  surLeWebAide: 'Ouvre le site complet, sans vous reconnecter.',
  photoLabel: 'Photo de profil, toucher pour la changer',
  retirerPhoto: 'Retirer la photo',
  photoRefusee: 'L’accès aux photos est refusé. Autorisez-le dans les réglages du téléphone pour choisir une photo.',
  photoEchec: 'La photo n’a pas pu être gardée. Réessayez.',
};

const en = {
  motDePasseAide: 'Choose a new password.',
  surLeWeb: 'On the web',
  surLeWebAide: 'Opens the full site, without signing in again.',
  photoLabel: 'Profile photo, tap to change',
  retirerPhoto: 'Remove the photo',
  photoRefusee: 'Photo access is denied. Allow it in the phone settings to choose a photo.',
  photoEchec: 'The photo could not be kept. Try again.',
};
