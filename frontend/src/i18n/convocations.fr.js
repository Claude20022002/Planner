/**
 * Convocations aux examens (EDT-06) : boutons de l'écran et textes des impressions. Le document imprimé
 * n'écrit ni « étudiant » ni « élève » : il sert au collège comme au supérieur (question 12).
 */
export default {
  ecran: {
    maConvocation: 'Salle {{salle}} · place {{place}} · convocation à {{heure}}',
    imprimerMa: 'Imprimer ma convocation',
    imprimer: 'Imprimer',
    menu: 'Impressions de l’épreuve',
    republier: 'Publier de nouveau',
    republierAide: 'Places gardées ; les personnes ajoutées sont placées.',
    toutes: 'Toutes les convocations',
    emargement: 'Listes d’émargement',
    affichage: 'Listes à afficher à la porte',
    langue: 'Langue du document',
    dernierPlacement: 'Places données le {{date}}',
    aucunePlace: 'Aucune place : publiez l’épreuve pour placer chaque personne.',
    erreur: 'Impression impossible. Réessayez dans un instant.',
    fenetre: 'Autorisez les fenêtres pour ce site, puis relancez l’impression.',
  },
  document: {
    convocation: 'Convocation',
    epreuve: 'Épreuve',
    module: 'Module',
    date: 'Date',
    heureConvocation: 'Heure de convocation',
    horaires: 'Début et fin',
    salle: 'Salle',
    place: 'Place',
    numero: 'N°',
    nom: 'Nom',
    prenom: 'Prénom',
    signature: 'Signature',
    emargement: 'Liste d’émargement',
    affichage: 'Liste de la salle',
    surveillants: 'Surveillants',
    inscrits: 'Inscrits',
    presents: 'Présents',
    absents: 'Absents',
    signaturesSurveillants: 'Signatures des surveillants',
  },
};
