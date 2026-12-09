// Rôle : rubriques des onglets Études et Ressources (avenant 2, § 3) : clé du texte et écran ouvert ; testées contre les routes existantes.

/**
 * Seulement ce que le serveur sert aujourd'hui (réponse 24 du chef). À venir dans Études :
 * absences, Mes examens, Calendrier de l'année (lot de l'agent de Cursor), puis les notes (VSC-08)
 * et les demandes de documents (DOC-01) quand le serveur les fournira.
 */
export const RUBRIQUES_ETUDES = [
  { cle: 'cours', chemin: '/bibliotheque' },
];

/** De l'avenir vers l'apprentissage : stages de l'école, partager le sien, bibliothèque, jeux */
export const RUBRIQUES_RESSOURCES = [
  { cle: 'stages', chemin: '/stage/offres' },
  { cle: 'partager', chemin: '/stage/partager' },
  { cle: 'bibliotheque', chemin: '/bibliotheque' },
  { cle: 'jeux', chemin: '/jeux' },
];
