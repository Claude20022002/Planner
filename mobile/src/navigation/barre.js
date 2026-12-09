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
/** Écart entre le haut d'une colonne et la pastille : l'icône est posée là, la pastille mobile s'y aligne */
export const HAUT_PASTILLE = 6;

/**
 * Mouvement au changement d'onglet (chef, 9 déc. : « une animation fluide pour la transition ») :
 * la pastille glisse vers l'onglet choisi, l'écran se décale légèrement. Revient sur le § 10 qui
 * n'en voulait aucun. Ressort court : posé en moins de 300 ms, sans rebond visible.
 */
export const RESSORT_PASTILLE = { damping: 22, stiffness: 260, mass: 0.7 };

/*
 * Rebond de l'icône, à la manière de la barre de Facebook (chef, 9 déc.) : l'icône s'enfonce sous le
 * doigt, puis, quand l'onglet devient actif, monte un peu au-dessus de sa taille et s'y repose avec un
 * léger rebond. Moins de 400 ms en tout ; rien si le téléphone demande moins de mouvement.
 */
export const REBOND = {
  enfonce: 0.86, // taille sous le doigt
  sommet: 1.18, // taille au plus haut du rebond
  dureeEnfonce: 90,
  dureeMontee: 110,
  ressort: { damping: 9, stiffness: 320, mass: 0.6 }, // retour à 1 : un petit dépassement visible
};

/** Taille de l'icône à chaque temps du geste ; 1 partout si le téléphone demande moins de mouvement */
export const tailleRebond = (temps, reduire) => {
  if (reduire) return 1;
  if (temps === 'appui') return REBOND.enfonce;
  if (temps === 'sommet') return REBOND.sommet;
  return 1;
};

/** Position horizontale de la pastille sous l'onglet `index`, dans une rangée de `largeur` px */
export const xPastille = (index, largeur, nombre = ONGLETS_VISIBLES.length) => {
  const colonne = (largeur - 2 * PAD_PILULE) / nombre;
  return PAD_PILULE + index * colonne + (colonne - PASTILLE.largeur) / 2;
};

/** Transition des écrans d'onglet : léger décalage, rien si le téléphone demande moins de mouvement */
export const animationOnglets = (reduire) => (reduire ? 'none' : 'shift');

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
