// Rôle : mesures et règles de la barre d'onglets flottante (avenant 2, § 10, revue après l'essai du 9 déc.) ; sans écran, donc testées seules.

/** Onglets de la barre, dans l'ordre ; compte, bibliothèque et jeux n'y sont pas (href nul dans le layout) */
export const ONGLETS_VISIBLES = ['index', 'semaine', 'scan', 'etudes', 'ressources'];

/*
 * Mesures en px (dp). La pilule reste détachée des bords (réponse 38), mais chaque onglet montre
 * toujours son icône et son libellé, en colonnes égales, comme dans WhatsApp (chef, 9 déc. : « les
 * logos doivent être visibles »). L'onglet actif a une pastille pleine derrière son icône.
 */
export const PILULE_H = 68;
export const MARGE_COTE = 12;
export const PAD_PILULE = 4;
export const TAILLE_ICONE = 24;
export const PASTILLE = { largeur: 56, hauteur: 32 };
export const TAILLE_LIBELLE = 11;
/** Le libellé rétrécit jusqu'à cette part de sa taille avant d'être coupé (320 px, texte agrandi) */
export const RETRECISSEMENT_MIN = 0.8;
export const LARGEUR_MIN_ONGLET = 48;

/** Écart sous la pilule : proche de la zone sûre du bas sur iPhone, jamais moins de 12 px */
export const ecartBas = (insetBas = 0) => Math.max(insetBas - 8, 12);

/** Hauteur que la pilule occupe depuis le bas de l'écran : le contenu d'un onglet laisse cette place */
export const hauteurOnglets = (insetBas = 0) => PILULE_H + ecartBas(insetBas);

/** Largeur d'une colonne d'onglet : tout l'écran, moins les marges et le remplissage de la pilule, en parts égales */
export const largeurColonne = (largeurEcran, nombre = ONGLETS_VISIBLES.length) => (largeurEcran - 2 * MARGE_COTE - 2 * PAD_PILULE) / nombre;

/** Estimation grossière (0,55 taille de police par lettre, à vérifier sur téléphone) de la largeur d'un libellé */
export const largeurLibelleEstimee = (libelle, taille = TAILLE_LIBELLE) => Math.ceil(String(libelle).length * taille * 0.55);

/**
 * Place d'un onglet dans la rangée : une part égale, jamais moins de 48 px. Objet fixe, posé sur une
 * vue simple : le style-fonction d'un Pressable n'était pas appliqué sur téléphone (9 déc.).
 */
export const styleOnglet = () => ({ flexGrow: 1, flexShrink: 1, flexBasis: 0, minWidth: LARGEUR_MIN_ONGLET });

/** Les routes à afficher dans la barre, dans l'ordre fixé ci-dessus ; les autres (cachées) sont ignorées */
export const routesVisibles = (routes) => ONGLETS_VISIBLES.map((nom) => routes.find((r) => r.name === nom)).filter(Boolean);
