// Rôle : mesures et règles de la barre d'onglets flottante en pilule (avenant 2, § 10) ; sans écran, donc testées seules.

/** Onglets de la barre, dans l'ordre ; compte, bibliothèque et jeux n'y sont pas (href nul dans le layout) */
export const ONGLETS_VISIBLES = ['index', 'semaine', 'scan', 'etudes', 'ressources'];

// Mesures en px (dp). La pilule est détachée des bords : marge de côté, puis un écart sous elle.
export const PILULE_H = 60;
export const MARGE_COTE = 12;
export const PAD_PILULE = 4;
export const LARGEUR_MIN_ONGLET = 40;
export const TAILLE_ICONE = 22;
export const TAILLE_ICONE_ACTIVE = 20;
export const TAILLE_ICONE_SCAN = 26;
export const PAD_ACTIF = 12;
export const ECART_ICONE_LIBELLE = 6;
export const TAILLE_LIBELLE = 12;

/** Écart sous la pilule : proche de la zone sûre du bas sur iPhone, jamais moins de 12 px */
export const ecartBas = (insetBas = 0) => Math.max(insetBas - 8, 12);

/** Hauteur que la pilule occupe depuis le bas de l'écran : le contenu d'un onglet laisse cette place */
export const hauteurOnglets = (insetBas = 0) => PILULE_H + ecartBas(insetBas);

/**
 * Largeur dont dispose le libellé de l'onglet actif : tout l'écran, moins les marges, le remplissage
 * de la pilule, les quatre autres onglets à leur largeur minimale, et l'icône et les marges de l'actif.
 */
export const largeurLibelleMax = (largeurEcran, nombre = ONGLETS_VISIBLES.length) =>
  largeurEcran - 2 * MARGE_COTE - 2 * PAD_PILULE - (nombre - 1) * LARGEUR_MIN_ONGLET - 2 * PAD_ACTIF - TAILLE_ICONE_ACTIVE - ECART_ICONE_LIBELLE;

/** Estimation grossière (une demi-taille de police par lettre, à vérifier sur téléphone) : le libellé coupé reste lisible en entier à l'oral */
export const largeurLibelleEstimee = (libelle) => Math.ceil(String(libelle).length * TAILLE_LIBELLE * 0.5);

/** Les routes à afficher dans la barre, dans l'ordre fixé ci-dessus ; les autres (cachées) sont ignorées */
export const routesVisibles = (routes) => ONGLETS_VISIBLES.map((nom) => routes.find((r) => r.name === nom)).filter(Boolean);
