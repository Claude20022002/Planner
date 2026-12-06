/**
 * Textes des écrans d'accès ajoutés par MOB-11 (code de double authentification, mot de passe
 * provisoire, mot de passe oublié, réinitialisation), fondus dans l'espace « app » par i18n.js.
 * Les règles du mot de passe sont celles du serveur (backend/utils/passwordHelper.js).
 */
export const fr = {
  code: {
    aide: 'Votre compte est protégé par la double authentification. Ouvrez votre application d’authentification et saisissez le code affiché.',
    libelle: 'Code',
    secours: 'Sans votre téléphone d’authentification, saisissez l’un de vos codes de secours.',
    valider: 'Valider le code',
    retour: 'Revenir à l’identifiant',
    incorrect: 'Ce code est incorrect. Vérifiez-le, puis réessayez.',
    expire: 'La connexion a expiré. Saisissez de nouveau votre identifiant et votre mot de passe.',
  },
  motDePasse: {
    titre: 'Choisissez votre mot de passe',
    aide: 'L’école vous a remis un mot de passe provisoire. Remplacez-le par le vôtre pour continuer.',
    actuel: 'Mot de passe provisoire',
    nouveau: 'Nouveau mot de passe',
    confirmation: 'Confirmez le nouveau mot de passe',
    regles: 'Au moins 12 caractères ; une phrase de passe convient. Évitez votre nom, votre identifiant et les mots de passe courants.',
    differents: 'Les deux mots de passe ne sont pas identiques.',
    refuse: 'Ce mot de passe n’a pas été accepté.',
    valider: 'Enregistrer',
    deconnexion: 'Se déconnecter',
  },
  oubli: {
    titre: 'Mot de passe oublié',
    aide: 'Saisissez votre identifiant. Si votre compte a une adresse e-mail, vous y recevrez un lien pour choisir un nouveau mot de passe.',
    demander: 'Recevoir le lien',
    envoye: 'Si ce compte a une adresse e-mail, un lien vient d’y être envoyé. Il est valable 1 heure.',
    sansAdresse: 'Votre école ne vous a pas donné d’adresse e-mail ? Demandez un nouveau mot de passe à l’administration.',
    dejaLien: 'J’ai déjà reçu un lien',
    lien: 'Lien reçu par e-mail',
    lienAide: 'Dans l’e-mail, copiez le lien en entier, puis collez-le ici.',
    lienInvalide: 'Ce lien est incomplet. Copiez-le de nouveau en entier depuis l’e-mail.',
    continuer: 'Continuer',
    retour: 'Revenir à la connexion',
  },
  reinitialisation: {
    titre: 'Nouveau mot de passe',
    aide: 'Choisissez votre nouveau mot de passe. Vous serez déconnecté de tous vos appareils.',
    valider: 'Enregistrer',
    reussi: 'Votre mot de passe est changé. Connectez-vous avec le nouveau.',
    seConnecter: 'Se connecter',
  },
};

export const en = {
  code: {
    aide: 'Your account uses two-step verification. Open your authenticator app and enter the code it shows.',
    libelle: 'Code',
    secours: 'Without your authenticator phone, enter one of your backup codes.',
    valider: 'Confirm code',
    retour: 'Back to username',
    incorrect: 'This code is wrong. Check it and try again.',
    expire: 'Sign-in expired. Enter your username and password again.',
  },
  motDePasse: {
    titre: 'Choose your password',
    aide: 'Your school gave you a temporary password. Replace it with your own to continue.',
    actuel: 'Temporary password',
    nouveau: 'New password',
    confirmation: 'Confirm new password',
    regles: 'At least 12 characters; a passphrase works. Avoid your name, your username and common passwords.',
    differents: 'The two passwords don’t match.',
    refuse: 'This password was not accepted.',
    valider: 'Save',
    deconnexion: 'Sign out',
  },
  oubli: {
    titre: 'Forgot password',
    aide: 'Enter your username. If your account has an email address, you’ll receive a link there to choose a new password.',
    demander: 'Send me the link',
    envoye: 'If this account has an email address, a link has just been sent to it. It is valid for 1 hour.',
    sansAdresse: 'No email address from your school? Ask the administration for a new password.',
    dejaLien: 'I already have a link',
    lien: 'Link from the email',
    lienAide: 'In the email, copy the whole link, then paste it here.',
    lienInvalide: 'This link is incomplete. Copy the whole link from the email again.',
    continuer: 'Continue',
    retour: 'Back to sign in',
  },
  reinitialisation: {
    titre: 'New password',
    aide: 'Choose your new password. You will be signed out on all your devices.',
    valider: 'Save',
    reussi: 'Your password has been changed. Sign in with the new one.',
    seConnecter: 'Sign in',
  },
};
