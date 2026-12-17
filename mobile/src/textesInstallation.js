/**
 * Textes de l'écran de l'adresse de l'école (MOB-07), fondus dans l'espace « app » par i18n.js.
 * À l'écran, on dit « adresse de l'école », jamais « installation » (question 13 du plan).
 */
export const fr = {
  installation: {
    titre: 'Adresse de l’école',
    aide: 'Saisissez l’adresse Planner que votre école vous a donnée.',
    libelle: 'Adresse de l’école',
    exemple: 'planner.exemple.org',
    exempleAide: 'Par exemple : planner.exemple.org',
    continuer: 'Continuer',
    reessayer: 'Réessayer',
    arreter: 'Arrêter',
    annuler: 'Annuler',
    confirmerTitre: 'Est-ce bien votre école ?',
    domaine: 'Adresse : {{domaine}}',
    confirmerAide: 'Votre identifiant et votre mot de passe seront envoyés à cette adresse seulement.',
    utiliser: 'Utiliser cette adresse',
    modifier: 'Modifier l’adresse',
    ligne: 'Adresse de l’école : {{domaine}} (changer)',
    changerEcole: 'Changer d’école',
    session: 'Votre session est ouverte. Déconnectez-vous d’abord pour changer l’adresse de l’école.',
    retour: 'Revenir à l’application',
    erreurs: {
      invalide: 'Cette adresse n’est pas valide. Saisissez-la comme votre école vous l’a donnée, par exemple planner.exemple.org.',
      http: 'Cette adresse n’est pas sécurisée (http://). Demandez à votre école son adresse en https://.',
      pasPlanner: 'Cette adresse ne mène pas à Planner. Vérifiez-la auprès de votre école.',
      injoignable: 'Cette adresse ne répond pas. Vérifiez votre connexion, puis réessayez.',
      enregistrement: 'L’adresse n’a pas pu être enregistrée sur le téléphone. Réessayez.',
    },
  },
};

export const en = {
  installation: {
    titre: 'School address',
    aide: 'Enter the Planner address your school gave you.',
    libelle: 'School address',
    exemple: 'planner.example.org',
    exempleAide: 'For example: planner.example.org',
    continuer: 'Continue',
    reessayer: 'Try again',
    arreter: 'Stop',
    annuler: 'Cancel',
    confirmerTitre: 'Is this your school?',
    domaine: 'Address: {{domaine}}',
    confirmerAide: 'Your username and password will be sent only to this address.',
    utiliser: 'Use this address',
    modifier: 'Edit the address',
    ligne: 'School address: {{domaine}} (change)',
    changerEcole: 'Change school',
    session: 'You are signed in. Sign out first to change the school address.',
    retour: 'Back to the app',
    erreurs: {
      invalide: 'This address is not valid. Enter it as your school gave it to you, for example planner.example.org.',
      http: 'This address is not secure (http://). Ask your school for its https:// address.',
      pasPlanner: 'This address does not lead to Planner. Check it with your school.',
      injoignable: 'This address is not responding. Check your connection, then try again.',
      enregistrement: 'The address could not be saved on the phone. Try again.',
    },
  },
};
