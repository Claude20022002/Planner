// Rôle : dire un refus du serveur avec les mots de l'application, dans la langue de l'écran. Le message brut du serveur, en français seulement, n'est jamais montré (audit MOB-15, G2-10).

/** Refus que le serveur nomme par un code */
const CODES = {
  PAS_REJOINT: 'app.refus.pasRejoint',
  DIRECT_TERMINE: 'app.direct.termine',
  QUESTION_FERMEE: 'app.refus.questionFermee',
  DEJA_REPONDU: 'app.refus.dejaRepondu',
  SONDAGE_FERME: 'app.refus.sondageFerme',
  SONDAGES_FERMES: 'app.refus.sondagesFermes',
  SONDAGE_DEJA_REPONDU: 'app.refus.sondageDejaRepondu',
  CONFIG_HTTP: 'app.connexion.erreurConfiguration',
};

/**
 * Refus sans code : reconnus par un morceau de leur phrase. Le plus précis d'abord. Le test
 * refus.test.js relit le code du serveur : une phrase changée là-bas le fait échouer ici.
 */
export const PHRASES = [
  ["a déjà servi à l'appel d'un autre étudiant", 'telephonePartage'],
  ['Votre compte est lié à un autre téléphone', 'compteAutreTelephone'],
  ["chacun pointe avec son propre téléphone. L'enseignant en est averti", 'telephoneDUnAutreSignale'],
  ["Ce téléphone est lié au compte d'un autre étudiant", 'telephoneDUnAutre'],
  ["avec l'application Planner à jour", 'applicationAJour'],
  ["depuis l'application Planner, sur votre nouveau téléphone", 'applicationAJour'],
  ["n'est pas un appel Planner", 'pasUnAppel'],
  ["L'appel de cette séance est fermé", 'appelFerme'],
  ['Code expiré', 'codeExpire'],
  ['Code invalide', 'codeInvalide'],
  ['dans un groupe de cette séance', 'pasDansLeGroupe'],
  ["Aucun téléphone n'est lié à votre compte", 'aucunTelephone'],
  ['Ce téléphone est déjà celui de votre compte', 'dejaCeTelephone'],
  ['Cette session de jeu est terminée', 'jeuTermine'],
  ['Cette session est terminée', 'jeuTermine'],
  ['Aucune session de jeu ne porte ce code', 'jeuIntrouvable'],
  ['Session introuvable', 'jeuIntrouvable'],
  ['pour un module que vous ne suivez pas', 'coursNonSuivi'],
  ['Cette partie se joue au tableau', 'auTableau'],
  ['chacun joue sur son téléphone', 'chacunSonTelephone'],
  ['La réponse doit faire de 1 à', 'reponseLongueur'],
  ['Ce quiz est réservé à une autre classe', 'autreClasse'],
  ['Le mot de passe doit contenir au moins', 'motDePasseCourt'],
  ['Le mot de passe doit contenir au plus', 'motDePasseLong'],
  ['Ce mot de passe est trop courant', 'motDePasseCourant'],
  ['Le mot de passe ne doit contenir ni votre nom', 'motDePassePersonnel'],
  ['Ce mot de passe figure dans une fuite', 'motDePasseFuite'],
  ['Mot de passe actuel incorrect', 'motDePasseActuel'],
  ['Mot de passe inchangé', 'motDePasseInchange'],
  ['Token expiré', 'lienExpire'],
  ['Token invalide', 'lienInvalide'],
  ['Réservé aux étudiants', 'etudiantsSeulement'],
];

/** { cle, variables } du refus, ou null s'il n'est pas reconnu. `n` : le dernier nombre de la phrase (« au plus 64 caractères »). */
export const lireRefus = (erreur) => {
  if (!erreur) return null;
  if (CODES[erreur.code]) return { cle: CODES[erreur.code], variables: {} };
  if (erreur.statut === 0 || erreur.code === 'RESEAU') return { cle: 'app.refus.horsLigne', variables: {} };
  if (erreur.statut === 429) return { cle: 'app.connexion.erreurTrop', variables: {} };
  const message = String(erreur.message ?? '');
  const trouve = PHRASES.find(([morceau]) => message.includes(morceau));
  if (!trouve) return null;
  return { cle: `app.refus.${trouve[1]}`, variables: { n: message.match(/\d+(?=\D*$)/)?.[0] ?? '' } };
};

/** La phrase à montrer ; `defaut` : la clé de l'écran quand le refus n'est pas reconnu */
export const phraseRefus = (t, erreur, defaut) => {
  const refus = lireRefus(erreur);
  return refus ? t(refus.cle, refus.variables) : t(defaut);
};
