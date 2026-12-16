// Rôle : dire un refus du serveur avec les mots de l'application, dans la langue de l'écran. Le message brut du serveur, en français seulement, n'est jamais montré (audit MOB-15, G2-10).

/**
 * Refus que le serveur nomme par un code, lu avant la phrase (docs/api/ERREURS.md, « Refus utilisés
 * par l'application mobile »). Un code absent d'ici, dont les codes par défaut d'un statut
 * (INTERDIT, CONFLIT…), ne dit rien de précis : la phrase est alors lue.
 */
export const CODES = {
  QR_APPEL_INVALIDE: 'app.refus.pasUnAppel',
  CODE_INVALIDE: 'app.refus.codeInvalide',
  CODE_APPEL_EXPIRE: 'app.refus.codeExpire',
  APPEL_FERME: 'app.refus.appelFerme',
  APPEL_HORS_GROUPE: 'app.refus.pasDansLeGroupe',
  ETUDIANTS_SEULEMENT: 'app.refus.etudiantsSeulement',
  APPLICATION_TELEPHONE_REQUISE: 'app.refus.applicationAJour',
  TELEPHONE_PARTAGE: 'app.refus.telephonePartage',
  COMPTE_AUTRE_TELEPHONE: 'app.refus.compteAutreTelephone',
  TELEPHONE_AUTRE_ETUDIANT_SIGNALE: 'app.refus.telephoneDUnAutreSignale',
  TELEPHONE_AUTRE_ETUDIANT: 'app.refus.telephoneDUnAutre',
  TELEPHONE_NON_LIE: 'app.refus.aucunTelephone',
  TELEPHONE_DEJA_LIE: 'app.refus.dejaCeTelephone',
  SESSION_JEU_TERMINEE: 'app.refus.jeuTermine',
  SESSION_JEU_INTROUVABLE: 'app.refus.jeuIntrouvable',
  MODULE_NON_SUIVI: 'app.refus.coursNonSuivi',
  JEU_AU_TABLEAU: 'app.refus.auTableau',
  JEU_SUR_TELEPHONE: 'app.refus.chacunSonTelephone',
  REPONSE_JEU_LONGUEUR: 'app.refus.reponseLongueur',
  QUIZ_AUTRE_CLASSE: 'app.refus.autreClasse',
  MOT_DE_PASSE_TROP_COURT: 'app.refus.motDePasseCourt',
  MOT_DE_PASSE_TROP_LONG: 'app.refus.motDePasseLong',
  MOT_DE_PASSE_COURANT: 'app.refus.motDePasseCourant',
  MOT_DE_PASSE_PERSONNEL: 'app.refus.motDePassePersonnel',
  MOT_DE_PASSE_DIVULGUE: 'app.refus.motDePasseFuite',
  MOT_DE_PASSE_ACTUEL_INCORRECT: 'app.refus.motDePasseActuel',
  MOT_DE_PASSE_INCHANGE: 'app.refus.motDePasseInchange',
  LIEN_REINITIALISATION_EXPIRE: 'app.refus.lienExpire',
  LIEN_REINITIALISATION_INVALIDE: 'app.refus.lienInvalide',
  PAS_REJOINT: 'app.refus.pasRejoint',
  DIRECT_TERMINE: 'app.direct.termine',
  QUESTION_FERMEE: 'app.refus.questionFermee',
  DEJA_REPONDU: 'app.refus.dejaRepondu',
  SONDAGE_FERME: 'app.refus.sondageFerme',
  SONDAGES_FERMES: 'app.refus.sondagesFermes',
  SONDAGE_DEJA_REPONDU: 'app.refus.sondageDejaRepondu',
  // Posé par l'application elle-même (api/client.js)
  CONFIG_HTTP: 'app.connexion.erreurConfiguration',
};

/**
 * Repli pour une école dont le serveur, plus ancien, n'envoie pas encore ces codes : le refus est
 * reconnu par un morceau de sa phrase. Le plus précis d'abord. Le test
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

// Ces phrases ont besoin de la limite, que seul le message du serveur porte (« au plus 64 caractères »)
const AVEC_LIMITE = new Set(['app.refus.reponseLongueur', 'app.refus.motDePasseCourt', 'app.refus.motDePasseLong']);

const avecVariables = (cle, message) => {
  if (!AVEC_LIMITE.has(cle)) return { cle, variables: {} };
  const n = message.match(/\d+(?=\D*$)/)?.[0];
  // Sans le nombre, la phrase aurait un trou : l'écran dit la sienne
  return n ? { cle, variables: { n } } : null;
};

/** { cle, variables } du refus, ou null s'il n'est pas reconnu */
export const lireRefus = (erreur) => {
  if (!erreur) return null;
  const message = String(erreur.message ?? '');
  if (CODES[erreur.code]) return avecVariables(CODES[erreur.code], message);
  if (erreur.statut === 0 || erreur.code === 'RESEAU') return { cle: 'app.refus.horsLigne', variables: {} };
  if (erreur.statut === 429) return { cle: 'app.connexion.erreurTrop', variables: {} };
  // « Token expiré » d'une session perdue n'est pas le lien expiré d'un mot de passe oublié
  if (erreur.statut === 401) return null;
  const trouve = PHRASES.find(([morceau]) => message.includes(morceau));
  return trouve ? avecVariables(`app.refus.${trouve[1]}`, message) : null;
};

/** La phrase à montrer ; `defaut` : la clé de l'écran quand le refus n'est pas reconnu */
export const phraseRefus = (t, erreur, defaut) => {
  const refus = lireRefus(erreur);
  return refus ? t(refus.cle, refus.variables) : t(defaut);
};
