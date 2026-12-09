// Rôle : phrases du Compte ajoutées par la reprise visuelle. Français, puis anglais sur le même sens.
/** Choisit le paquet selon la langue de l'écran. */
export const textesCompte = (langue) => ((langue || '').startsWith('en') ? en : fr);

const fr = {
  motDePasseAide: 'Choisissez un nouveau mot de passe.',
  surLeWeb: 'Sur le web',
  surLeWebAide: 'Ouvre le site complet, sans vous reconnecter.',
};

const en = {
  motDePasseAide: 'Choose a new password.',
  surLeWeb: 'On the web',
  surLeWebAide: 'Opens the full site, without signing in again.',
};
