// Rôle : à quel compte appartiennent les copies gardées sur le téléphone. Lu par le cache et par le dossier de l'aperçu.

/** `undefined` : pas encore connu (démarrage) ; `null` : personne n'est connecté ; sinon le compte accueilli. */
let titulaire;

export const poserTitulaire = (compte) => {
  titulaire = compte;
};

export const lireTitulaire = () => titulaire;
