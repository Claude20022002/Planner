// Rôle : rubriques des groupes Études et Ressources de la feuille Applications (avenant 2, § 3 ; avenant 5, § 3.2) : clé du texte et écran ouvert ; testées contre les routes existantes.

/**
 * Seulement ce que le serveur sert aujourd'hui (réponse 24 du chef).
 * Mes documents (certificats et attestations à demander) est aussi dans le Compte, groupe Scolarité (chef, 13 déc.).
 */
export const RUBRIQUES_ETUDES = [
  { cle: 'cours', chemin: '/cours' },
  // Projets de filière (lot 13m) : après Cours, les projets relèvent d'un cours ou de l'année (coordinateur, 14 déc.)
  { cle: 'projets', chemin: '/projets' },
  { cle: 'absences', chemin: '/etudes/absences' },
  { cle: 'examens', chemin: '/etudes/examens' },
  // Résultats publiés (VSC-08, étape 4) : après Examens, pas un sixième onglet.
  { cle: 'resultats', chemin: '/etudes/resultats' },
  { cle: 'calendrier', chemin: '/etudes/calendrier' },
  { cle: 'documents', chemin: '/documents' },
  // Frais de scolarité (chef, 16 déc.) : l'écran dit ce qui viendra, le serveur n'a pas encore de route.
  { cle: 'finance', chemin: '/finance' },
];

/** Les tuiles Absences et Projets disparaissent quand leurs routes répondent 404 sans code. */
export const rubriquesEtudesVisibles = (absencesVisibles, projetsVisibles = true) => (
  RUBRIQUES_ETUDES.filter((rubrique) => (rubrique.cle !== 'absences' || absencesVisibles) && (rubrique.cle !== 'projets' || projetsVisibles))
);

/**
 * Trois lignes : un seul Stage, les idées de projet, la Bibliothèque. Pas de jeux ici :
 * un quiz ou un jeu s'ouvre par le scan, sur diffusion de l'enseignant, comme la présence (§ 10, réponse 40).
 */
export const RUBRIQUES_RESSOURCES = [
  { cle: 'stage', chemin: '/stage' },
  { cle: 'idees', chemin: '/idees' },
  { cle: 'bibliotheque', chemin: '/bibliotheque' },
];
