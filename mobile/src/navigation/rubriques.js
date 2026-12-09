// Rôle : rubriques des onglets Études et Ressources (avenant 2, § 3) : clé du texte et écran ouvert ; testées contre les routes existantes.

/**
 * Seulement ce que le serveur sert aujourd'hui (réponse 24 du chef). À venir dans Études :
 * les notes (VSC-08) et les demandes de documents (DOC-01) quand le serveur les fournira.
 */
export const RUBRIQUES_ETUDES = [
  { cle: 'cours', chemin: '/bibliotheque' },
  { cle: 'absences', chemin: '/etudes/absences' },
  { cle: 'examens', chemin: '/etudes/examens' },
  { cle: 'calendrier', chemin: '/etudes/calendrier' },
];

/**
 * De l'avenir vers l'apprentissage : stages de l'école, partager le sien, bibliothèque. Pas de jeux ici :
 * un quiz ou un jeu s'ouvre par le scan, sur diffusion de l'enseignant, comme la présence (§ 10, réponse 40).
 */
export const RUBRIQUES_RESSOURCES = [
  { cle: 'stages', chemin: '/stage/offres' },
  { cle: 'partager', chemin: '/stage/partager' },
  { cle: 'bibliotheque', chemin: '/bibliotheque' },
];
