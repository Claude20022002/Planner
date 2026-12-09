// Rôle : phrases du Compte ajoutées par la reprise visuelle. Français, puis anglais sur le même sens.
/** Choisit le paquet selon la langue de l'écran. */
export const textesCompte = (langue) => ((langue || '').startsWith('en') ? en : fr);

const fr = {
  motDePasseAide: 'Choisissez un nouveau mot de passe.',
};

const en = {
  motDePasseAide: 'Choose a new password.',
};
