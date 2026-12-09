// Rôle : minutage et règles de l'ouverture animée (avenant 1 du plan MOB-ab-c) ; sans dépendance, pour être testé seul.

/**
 * Les trois temps, en millisecondes depuis le début. Total : 2,4 s au plus (exception à RI-22 accordée
 * par le chef le 9 déc. pour cette seule animation, d'abord 1,8 s ; portée à 2,4 s le 9 déc. après
 * l'essai sur téléphone, où « l'école n'apparaît pas assez » : Planner garde 1,1 s, l'école 1,3 s).
 *  1. feuilletage : quatre pages se soulèvent et se tournent en cascade, avec un léger rebond ;
 *  2. aiguilles : deux tours lancés, un petit dépassement, puis elles se posent (ressort) ;
 *     le logo fait un « pop » quand elles arrivent ;
 *  3. fondu enchaîné vers l'école (son logo et son nom, plus grands que Planner), qui entre en ressort,
 *     puis sortie vers l'application.
 * Les ressorts donnent le naturel (demande du chef : « naturelle, dynamique, ludique ») ; leurs
 * réglages sont ici, avec le minutage, pour être ajustés au même endroit après l'essai.
 */
export const TEMPS = {
  pas: 90, // décalage entre deux pages
  cadran: 260, // le cadran apparaît pendant les premières pages
  fondCadran: 200, // charte : duree
  aiguilles: 340,
  pop: 960, // le logo grossit un instant quand les aiguilles se posent
  dureePop: 120, // charte : duree-rapide
  fondu: 1080, // l'école (logo et nom) reste ensuite 1 s à l'écran avant la sortie
  dureeFondu: 320, // charte : duree-lente
  sortie: 2080,
  dureeSortie: 320,
  total: 2400,
};

/** Ressorts (Reanimated) : amorti assez pour se poser avant le temps suivant */
export const RESSORTS = {
  page: { damping: 13, stiffness: 150, mass: 0.8 },
  aiguilles: { damping: 11, stiffness: 70, mass: 0.9 },
  pop: { damping: 9, stiffness: 220, mass: 0.6 },
  ecole: { damping: 14, stiffness: 200, mass: 0.7 },
};

/** Tours des aiguilles avant la position du logo, en degrés (négatif : sens des aiguilles d'une montre) */
export const TOURS = { minutes: -720, heures: -60 };

/** Ampleurs du mouvement : soulèvement d'une page (px), « pop » du logo, entrée du logo de l'école */
export const AMPLEURS = { soulevement: 10, pop: 1.07, departEcole: 0.92, departPlanner: 0.9 };

/** Jouée une seule fois par lancement, jamais si le téléphone demande de réduire les animations (RI-22). */
export const doitJouer = ({ dejaJouee, reduire }) => !dejaJouee && !reduire;

/**
 * Dernier plan : l'école si son logo est chargé à temps ou si le serveur a donné son nom, sinon Planner
 * seul (premier lancement sans réseau, ou sans école connue).
 */
export const planFinal = ({ logoPret, nom = null }) => (logoPret || nom ? 'ecole' : 'planner');

/** Plan de l'école : marge de chaque côté de l'écran, et cadre blanc autour du logo (px) */
export const MARGE_ECOLE = 32;
export const CADRE_LOGO = { cote: 22, haut: 18 };
const LOGO_MAX = { largeur: 256, hauteur: 104 };

/**
 * Taille du logo de l'école : 256 × 104 au plus, et jamais plus large que l'écran moins ses marges
 * et son cadre (essai du 9 déc. : le plan de l'école débordait). Proportions gardées.
 */
export const tailleLogoEcole = (largeurEcran) => {
  const place = Math.max(0, largeurEcran - 2 * MARGE_ECOLE - 2 * CADRE_LOGO.cote);
  const largeur = Math.min(LOGO_MAX.largeur, place);
  return { width: largeur, height: Math.round((largeur * LOGO_MAX.hauteur) / LOGO_MAX.largeur) };
};
