// Rôle : minutage et règles de l'ouverture animée (avenant 1 du plan MOB-ab-c) ; sans dépendance, pour être testé seul.

/**
 * Les trois temps, en millisecondes depuis le début. Total : 1,8 s au plus (exception à RI-22
 * accordée par le chef le 9 déc. pour cette seule animation).
 *  1. feuilletage : quatre pages se soulèvent et se tournent en cascade, avec un léger rebond ;
 *  2. aiguilles : deux tours lancés, un petit dépassement, puis elles se posent (ressort) ;
 *     le logo fait un « pop » quand elles arrivent ;
 *  3. fondu enchaîné vers le logo de l'école, qui entre en ressort, puis sortie vers l'application.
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
  fondu: 1080, // le logo de l'école reste ensuite 0,4 s à l'écran avant la sortie
  dureeFondu: 320, // charte : duree-lente
  sortie: 1520,
  dureeSortie: 320,
  total: 1840,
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

/** Dernier plan : le logo de l'école s'il est chargé à temps, sinon Planner seul. */
export const planFinal = ({ logoPret }) => (logoPret ? 'ecole' : 'planner');
