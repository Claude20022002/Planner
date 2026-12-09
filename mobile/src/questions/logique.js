/**
 * Logique pure des questions de classe (COU-04) : bornes du serveur (120 caractères pour le titre,
 * 2 000 pour le texte), validation du brouillon, libellés d'état et d'auteur, erreurs, fusion des
 * pages. Sans écran : testée par Jest. Les règles viennent de backend/services/cours/questions.
 */

export const FILTRES = ['toutes', 'sans_reponse', 'avec_reponse'];
export const MOTIFS = ['contenu_personnel', 'comportement', 'autre'];
export const LIMITE_TITRE = 120;
export const LIMITE_TEXTE = 2000;
export const ETATS = ['a_repondre', 'sans_reponse', 'avec_reponse', 'votre_question_a_recu_une_reponse'];

const CLASSE = /^(\d{1,10})-(\d{1,10})$/;
const ENTIER = /^\d{1,10}$/;
const CONTROLE = /\p{Cc}/u;
const REFERENCE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/** Remplace `{{cle}}` dans un modèle de texte. */
export const remplir = (modele, vars = {}) =>
  String(modele ?? '').replace(/\{\{(\w+)\}\}/g, (_, cle) => (vars[cle] != null ? String(vars[cle]) : ''));

/** Paramètre `classe` de la route : « idCours-idGroupe ». Null si la forme n'est pas bonne. */
export const lireClasse = (valeur) => {
  const [, idCours, idGroupe] = (typeof valeur === 'string' && CLASSE.exec(valeur)) || [];
  return idCours ? { idCours, idGroupe } : null;
};

export const idValide = (valeur) => ENTIER.test(String(valeur ?? ''));

/** Le filtre « Toutes » n'envoie aucun paramètre ; un filtre inconnu non plus. */
export const filtreServeur = (filtre) => (filtre === 'sans_reponse' || filtre === 'avec_reponse' ? filtre : undefined);

/** Premier texte d'un paramètre de route (Expo peut donner une chaîne ou une liste). */
export const parametre = (valeur) => {
  const brut = Array.isArray(valeur) ? valeur[0] : valeur;
  return typeof brut === 'string' ? brut : '';
};

/** Réseau coupé ou injoignable. Inconnu (`null`) : on laisse l'appel partir. */
export const reseauCoupe = (etat) => etat?.isConnected === false || etat?.isInternetReachable === false;

/** Longueur en caractères (points de code), comme le serveur. */
export const longueur = (texte) => Array.from(String(texte ?? '')).length;

/** Le serveur refuse les caractères de contrôle, sauf tabulation et retour à la ligne. */
const controle = (valeur) => CONTROLE.test(String(valeur).replace(/[\t\n\r]/g, ''));

/**
 * Brouillon d'une question : { ok, erreurs: { titre?, texte? } }, chaque erreur valant
 * 'vide' | 'trop_long' | 'controle'.
 */
export const valideBrouillon = ({ titre = '', texte = '' } = {}) => {
  const erreurs = {};
  const verifier = (champ, valeur, max) => {
    const nettoye = String(valeur).trim();
    if (!nettoye) erreurs[champ] = 'vide';
    else if (longueur(nettoye) > max) erreurs[champ] = 'trop_long';
    else if (controle(valeur)) erreurs[champ] = 'controle';
  };
  verifier('titre', titre, LIMITE_TITRE);
  verifier('texte', texte, LIMITE_TEXTE);
  return { ok: Object.keys(erreurs).length === 0, erreurs };
};

/** Libellé de l'état d'un fil (texte de `tx.etats`). Un état inconnu se lit « Sans réponse ». */
export const libelleEtat = (etat, tx) => tx.etats[ETATS.includes(etat) ? etat : 'sans_reponse'];

/**
 * Qui a écrit. « Vous » pour son propre message ; le nom seulement pour un enseignant (lecture.js
 * ne nomme jamais l'étudiant : on écrit « Un étudiant »).
 */
export const libelleAuteur = (auteur, tx) => {
  if (!auteur) return '';
  if (auteur.est_moi) return tx.auteurs.vous;
  if (auteur.role === 'enseignant') return auteur.nom || tx.auteurs.enseignant;
  return tx.auteurs.etudiant;
};

/** Le serveur n'autorise le retrait qu'à l'auteur : l'action n'est proposée que pour sa question. */
export const peutRetirer = (fil) => fil?.auteur?.est_moi === true;

/**
 * On ne signale pas son propre message. « question » : pas si on l'a écrite.
 * « reponse » : seulement s'il y en a une, et qu'on ne l'a pas écrite.
 */
export const peutSignaler = (fil, cible) => {
  if (cible === 'question') return Boolean(fil) && fil.auteur?.est_moi !== true;
  if (cible === 'reponse') return Boolean(fil?.reponse) && fil.reponse.auteur?.est_moi !== true;
  return false;
};

/** Erreur d'API → clé de message : hors ligne, plafond, indisponible, invalide ou erreur générique. */
export const cleErreur = (erreur) => {
  const statut = erreur?.statut ?? erreur?.status;
  if (erreur?.code === 'RESEAU' || statut === 0) return 'hors_ligne';
  if (erreur?.code === 'PLAFOND_QUESTIONS' || statut === 429) return 'plafond';
  if (statut === 404 || statut === 403) return 'indisponible';
  if (statut === 400) return 'invalide';
  return 'erreur';
};

export const cleCacheFils = (idCours, idGroupe, filtre) => `questions.${idCours}.${idGroupe}.${filtre}`;

/** Ajoute la page suivante sans doublon (une question peut changer de page entre deux appels). */
export const fusionnerFils = (deja = [], suite = []) => {
  const vus = new Set(deja.map((f) => f.id_question));
  return [...deja, ...suite.filter((f) => !vus.has(f.id_question))];
};

/**
 * Relecture de la première page : elle remplace l'ancienne, les pages déjà
 * chargées ensuite restent, sans doublon.
 */
export const relirePremierePage = (deja = [], idsPremiere = [], page = []) => {
  const premiere = new Set(idsPremiere);
  const dansPage = new Set(page.map((f) => f.id_question));
  const suite = deja.filter((f) => !premiere.has(f.id_question) && !dansPage.has(f.id_question));
  return [...page, ...suite];
};

export const referenceValide = (valeur) => REFERENCE.test(String(valeur ?? ''));
