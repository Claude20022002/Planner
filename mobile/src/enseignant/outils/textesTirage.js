// Rôle : textes du tirage animé et de l'envoi des groupes (MOB-30, avenant 1) ; français, puis anglais. textes.js reste à l'intégration.

/** Le paquet de la langue de l'écran */
export const textesTirage = (langue) => ((langue || '').startsWith('en') ? en : fr);

export const fr = {
  voirResultat: 'Voir le résultat',
  envoyer: 'Envoyer aux étudiants',
  envoyerTitre: (classe) => `Envoyer les groupes de ${classe}`,
  envoyerAide: (n) => (n > 1
    ? `${n} groupes. Chaque étudiant lira tous les groupes.`
    : 'Un groupe. Chaque étudiant lira tous les groupes.'),
  envoyerAction: 'Envoyer',
  titreAnnonce: 'Liste des groupes',
  envoyes: 'Les étudiants ont reçu la liste des groupes.',
  tropLong: 'La liste dépasse 10 000 caractères. Raccourcissez-la, ou partagez-la.',
  titreTropLong: 'Le titre dépasse 200 caractères. Raccourcissez-le.',
  perdu: 'L’envoi n’a pas été confirmé. Ouvrez les annonces de la classe pour voir si la liste est partie.',
  echecEnvoi: 'La liste n’a pas pu être envoyée. Réessayez.',
};

export const en = {
  voirResultat: 'Show the result',
  envoyer: 'Send to students',
  envoyerTitre: (classe) => `Send the groups for ${classe}`,
  envoyerAide: (n) => (n > 1
    ? `${n} groups. Each student will read every group.`
    : 'One group. Each student will read every group.'),
  envoyerAction: 'Send',
  titreAnnonce: 'Group list',
  envoyes: 'Students have received the group list.',
  tropLong: 'The list is longer than 10,000 characters. Shorten it, or share it.',
  titreTropLong: 'The title is longer than 200 characters. Shorten it.',
  perdu: 'The send was not confirmed. Open the class announcements to see whether the list went out.',
  echecEnvoi: 'The list could not be sent. Try again.',
};
