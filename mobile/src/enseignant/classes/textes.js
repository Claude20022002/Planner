// Rôle : textes des classes de l'enseignant (MOB-16, lot 1a), français et anglais sur le même sens (conception, § 12).

/** Le paquet de la langue de l'écran */
export const textesClasses = (langue) => ((langue || '').startsWith('en') ? en : fr);

export const fr = {
  titre: 'Mes classes',
  chargement: 'Chargement…',
  reessayer: 'Réessayer',
  horsLigne: 'Pas de connexion. Réessayez une fois en ligne.',
  accesPerdu: 'Vous n’avez plus accès à cette classe.',
  echec: 'Vos classes n’ont pas pu s’afficher. Vérifiez votre connexion, puis réessayez.',
  vide: 'Aucune classe ne vous est attribuée.',
  filVide: 'Aucune nouveauté pour le moment.',
  fil: 'Fil',
  supportsVide: 'Aucun support dans cette classe pour le moment.',
  groupe: (groupe) => `Groupe ${groupe}`,
};

export const en = {
  titre: 'My classes',
  chargement: 'Loading…',
  reessayer: 'Try again',
  horsLigne: 'No connection. Try again when you’re online.',
  accesPerdu: 'You no longer have access to this class.',
  echec: 'Your classes couldn’t be displayed. Check your connection, then try again.',
  vide: 'No classes are assigned to you.',
  filVide: 'No updates yet.',
  fil: 'Stream',
  supportsVide: 'No materials in this class yet.',
  groupe: (groupe) => `Group ${groupe}`,
};
