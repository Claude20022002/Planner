// Rôle : mesures et règles de la barre d'onglets (avenant 2, § 10, revue après l'essai du 9 déc.) : pilule flottante sur iOS, barre pleine posée sur Android ; sans écran, donc testées seules.
import { TAILLES_TEXTE } from '../../echelle';
import { DUREE_RAPIDE_MS } from '../ui/mouvement';

/**
 * Onglets de la barre, dans l'ordre (avenant 5, § 3.1) : Aujourd'hui · Planning · Scanner · Applications · Compte.
 * Études et Ressources sont des groupes de la feuille Applications ; la bibliothèque et les jeux, des pages de la pile.
 */
export const ONGLETS_VISIBLES = ['index', 'semaine', 'scan', 'applications', 'compte'];

/**
 * Onglets de l'enseignant (MOB-02) : le scan et les applications restent des écrans étudiants ; un
 * enseignant a sa journée, sa semaine et son compte. Les routes demeurent déclarées, seule la barre se réduit.
 */
export const ONGLETS_ENSEIGNANT = ['index', 'semaine', 'compte'];

/*
 * Mesures en px (dp). La pilule reste détachée des bords (réponse 38), mais chaque onglet montre
 * toujours son icône et son libellé, en colonnes égales quand ils y tiennent, comme dans WhatsApp (chef, 9 déc. : « les
 * logos doivent être visibles »). L'onglet actif a une pastille pleine derrière son icône.
 */
export const PILULE_H = 68;
export const MARGE_COTE = 12;
/** Sous cette largeur d'écran, la pilule se rapproche des bords (marge de 8 px) pour que « Applications » tienne (chef, 13 déc.) */
export const ECRAN_ETROIT = 340;
export const MARGE_COTE_ETROIT = 8;
export const PAD_PILULE = 4;
export const TAILLE_ICONE = 24;
export const PASTILLE = { largeur: 56, hauteur: 32 };
/**
 * Écart entre la pastille et les bords de sa colonne : sur un écran étroit ou avec le texte agrandi, la colonne
 * du Compte (la dernière) devient plus étroite que 56 px et la pastille sortait de la pilule (chef, 13 déc.).
 * 6 px gardent la pastille hors de l'arrondi de la pilule, au bout de la rangée.
 */
export const ECART_PASTILLE = 6;
/** Jamais plus étroite que l'icône avec 4 px de chaque côté : le rond du Compte (28 px) y tient */
export const PASTILLE_MIN = TAILLE_ICONE + 8;
/** Taille des libellés d'onglet de Material 3, le jeton texte-mini de la charte (lot 12) ; jamais moins (audit MOB-15, G1-1) */
export const TAILLE_LIBELLE = TAILLES_TEXTE.xs.px;
/** Le réglage de texte du téléphone est suivi jusque-là, tant que les cinq libellés tiennent en entier */
export const AGRANDISSEMENT_MAX = 1.3;
export const LARGEUR_MIN_ONGLET = 48;
/**
 * Air gardé par colonne pour dire que les cinq libellés tiennent : l'estimation des chasses était trop juste à
 * 320 dp, où 2 px de reste coupaient « Compte » (lot 12, 13 déc.).
 */
export const AIR_LIBELLE = 4;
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
 * léger rebond. Enfoncée et montée durent la durée rapide de la charte ; rien si le téléphone demande
 * moins de mouvement.
 */
export const REBOND = {
  enfonce: 0.86, // taille sous le doigt
  sommet: 1.18, // taille au plus haut du rebond
  dureeEnfonce: DUREE_RAPIDE_MS,
  dureeMontee: DUREE_RAPIDE_MS,
  ressort: { damping: 9, stiffness: 320, mass: 0.6 }, // retour à 1 : un petit dépassement visible
};

/** Taille de l'icône à chaque temps du geste ; 1 partout si le téléphone demande moins de mouvement */
export const tailleRebond = (temps, reduire) => {
  if (reduire) return 1;
  if (temps === 'appui') return REBOND.enfonce;
  if (temps === 'sommet') return REBOND.sommet;
  return 1;
};

const somme = (nombres) => nombres.reduce((total, n) => total + n, 0);
/*
 * Chasse de chaque lettre dans Inter demi-gras, en fraction de la taille (relevée dans le fichier de la police,
 * 13 déc.). L'ancienne règle à deux largeurs sous-estimait « Compte » (le m) et coupait le libellé à 200 %.
 * Une lettre accentuée a la chasse de sa lettre de base ; un signe absent de la table compte large.
 */
const CHASSES = {
  a: 0.575, b: 0.625, c: 0.583, d: 0.625, e: 0.592, f: 0.389, g: 0.626, h: 0.613, i: 0.262, j: 0.262, k: 0.57, l: 0.262, m: 0.901,
  n: 0.612, o: 0.609, p: 0.625, q: 0.625, r: 0.397, s: 0.55, t: 0.354, u: 0.613, v: 0.587, w: 0.84, x: 0.569, y: 0.589, z: 0.566,
  A: 0.728, B: 0.66, C: 0.737, D: 0.723, E: 0.606, F: 0.588, G: 0.75, H: 0.746, I: 0.277, J: 0.58, K: 0.704, L: 0.566, M: 0.923,
  N: 0.76, O: 0.769, P: 0.646, Q: 0.773, R: 0.653, S: 0.651, T: 0.661, U: 0.736, V: 0.728, W: 1.021, X: 0.72, Y: 0.714, Z: 0.653,
  '’': 0.294, "'": 0.326, ' ': 0.252, '.': 0.319, '-': 0.466,
};
const CHASSE_INCONNUE = 0.8;
/** Marge au-dessus de la mesure : arrondis du rendu et graisse du libellé actif */
const MARGE_MESURE = 1.03;

const chasse = (lettre) => CHASSES[lettre] ?? CHASSES[lettre.normalize('NFD')[0]] ?? CHASSE_INCONNUE;

/** Largeur d'un libellé : la somme des chasses d'Inter demi-gras, un peu au-dessus de la mesure */
export const largeurLibelle = (libelle, taille = TAILLE_LIBELLE) => somme([...String(libelle)].map(chasse)) * taille * MARGE_MESURE;

/** Place qu'il faut à un onglet : celle de son libellé, jamais moins que la largeur d'un doigt */
const besoin = (libelle, echelle) => Math.max(LARGEUR_MIN_ONGLET, largeurLibelle(libelle, TAILLE_LIBELLE * echelle));

/** Les libellés tiennent tous dans cette place, à cette échelle, avec leur air */
const tiennent = (libelles, place, echelle) => somme(libelles.map((l) => besoin(l, echelle))) + libelles.length * AIR_LIBELLE <= place;

/** Les cinq libellés tiennent-ils en entier ? Sinon, seul l'onglet actif garde le sien (chef, 13 déc., lot 12) */
export const libellesEntiers = (libelles, largeur, echelle = 1) => tiennent(libelles, largeur - 2 * PAD_PILULE, echelle);

/** Agrandissement des libellés : le réglage du téléphone, plafonné, réduit seulement pour que les cinq tiennent en entier */
export const echelleLibelles = (libelles, largeur, reglage = 1) => {
  const voulue = Math.min(Math.max(reglage || 1, 1), AGRANDISSEMENT_MAX);
  const place = largeur - 2 * PAD_PILULE;
  // Par pas de 1 % : la largeur minimale d'un onglet empêche un calcul direct
  for (let pas = Math.round(voulue * 100); pas > 100; pas -= 1) {
    if (tiennent(libelles, place, pas / 100)) return pas / 100;
  }
  return 1;
};

/**
 * Largeur de chaque colonne : cinq parts égales quand chaque libellé tient dans la sienne ; sinon (écran
 * étroit ou texte agrandi), chacun reçoit sa place et le reste est partagé. Aucun libellé n'est coupé ni réduit :
 * quand les cinq ne tiennent pas, seul l'onglet `actif` garde la place de son libellé, les autres celle d'un doigt.
 */
export const colonnesOnglets = (libelles, largeur, echelle = 1, actif = -1) => {
  const place = largeur - 2 * PAD_PILULE;
  const part = place / libelles.length;
  const entiers = tiennent(libelles, place, echelle);
  const besoins = libelles.map((l, i) => (entiers || i === actif ? besoin(l, echelle) : LARGEUR_MIN_ONGLET));
  if (besoins.every((b) => b <= part)) return besoins.map(() => part);
  const total = somme(besoins);
  if (total >= place) return besoins.map((b) => (b * place) / total);
  return besoins.map((b) => b + (place - total) / libelles.length);
};

/** Largeur de la pastille dans une colonne de cette largeur : 56 px, moins si la colonne est étroite */
export const largeurPastille = (colonne) => Math.max(PASTILLE_MIN, Math.min(PASTILLE.largeur, colonne - 2 * ECART_PASTILLE));

/** Position horizontale de la pastille sous l'onglet `index`, dans une rangée de ces `colonnes` */
export const xPastille = (index, colonnes) => PAD_PILULE + somme(colonnes.slice(0, index)) + (colonnes[index] - largeurPastille(colonnes[index])) / 2;

/** Transition des écrans d'onglet : léger décalage, rien si le téléphone demande moins de mouvement */
export const animationOnglets = (reduire) => (reduire ? 'none' : 'shift');

/**
 * Écart constant entre le bas de la pilule et le haut de la barre du système.
 * L'essai MOB-01 : retirer 8 px de la marge faisait passer les libellés dessous,
 * avec trois boutons (marge 48) comme avec les gestes (marge 24).
 */
export const ECART_SYSTEME = 8;

/** Le bas de la pilule reste au-dessus de la marge système (`insets.bottom`), de cet écart */
export const ecartBas = (insetBas = 0) => Math.max(0, insetBas) + ECART_SYSTEME;

/** Marge entre la pilule et chaque bord de l'écran */
export const margeCote = (largeurEcran) => (largeurEcran < ECRAN_ETROIT ? MARGE_COTE_ETROIT : MARGE_COTE);

/** Largeur de la rangée d'onglets sur un écran de cette largeur */
export const largeurRangee = (largeurEcran) => largeurEcran - 2 * margeCote(largeurEcran);

/** Hauteur du contenu de la barre Android, au-dessus de la marge du système (barre Material 3). */
export const BARRE_ANDROID_H = 80;

/**
 * Cadre selon le système (essai MOB-01, correctif 2 bis).
 * iOS : pilule flottante, au-dessus de l'indicateur d'accueil.
 * Android : barre pleine largeur, posée en bas. Le padding bas a la couleur de la barre
 * et comble la marge du système : rien de transparent entre le contenu et la barre de l'appareil.
 * `largeurEcran` sert à la marge latérale de la pilule ; la barre pleine touche les bords.
 */
export const cadreBarre = (plateforme, insetBas = 0, largeurEcran = 0) => {
  const inset = Math.max(0, insetBas || 0);
  if (plateforme === 'ios') {
    return {
      variante: 'pilule',
      left: margeCote(largeurEcran),
      right: margeCote(largeurEcran),
      bottom: ecartBas(inset),
      hauteur: PILULE_H,
      paddingBas: 0,
      opaque: false,
    };
  }
  return {
    variante: 'pleine',
    left: 0,
    right: 0,
    bottom: 0,
    hauteur: BARRE_ANDROID_H,
    paddingBas: inset,
    opaque: true,
  };
};

/**
 * Hauteur occupée depuis le bas de l'écran, marge du système comprise.
 * Sans plateforme : la pilule iOS, pour les mesures déjà établies.
 */
export const hauteurOnglets = (insetBas = 0, plateforme = 'ios') => {
  const cadre = cadreBarre(plateforme, insetBas);
  return cadre.hauteur + (cadre.variante === 'pilule' ? cadre.bottom : cadre.paddingBas);
};

/** Air entre le dernier élément d'une liste et le haut de la barre */
export const AIR_CONTENU = 16;

/** Marge basse du contenu d'un écran à onglets : hauteur réelle de la barre de la plateforme, plus cet air */
export const margeContenuOnglets = (insetBas = 0, air = AIR_CONTENU, plateforme = 'ios') => hauteurOnglets(insetBas, plateforme) + air;

/**
 * Place d'un onglet dans la rangée : la largeur de sa colonne. Objet fixe, posé sur une vue simple : le
 * style-fonction d'un Pressable n'était pas appliqué sur téléphone (9 déc.).
 */
export const styleOnglet = (largeur) => ({ flexGrow: 0, flexShrink: 1, flexBasis: largeur });

/**
 * Avatar de l'onglet Compte. Au repos, le rond et le signe prennent la couleur neutre des autres
 * icônes : un rond accent en même temps qu'une autre pastille faisait deux onglets actifs
 * (essai MOB-01, correctif 3). La couleur vive ne revient que si Compte est l'onglet actif.
 */
export const couleursAvatar = (actif, couleurs) => (actif
  ? { fond: couleurs.accent, encre: couleurs.surAccent, bordure: 2, bord: couleurs.surAccent, icone: couleurs.surAccent, epaisseur: 2.25 }
  : { fond: couleurs.filet, encre: couleurs.lettre, bordure: 0, bord: 'transparent', icone: couleurs.lettre, epaisseur: 2 });

/** Onglets de la barre selon le rôle du compte connecté */
export const ongletsDuRole = (role) => (role === 'enseignant' ? ONGLETS_ENSEIGNANT : ONGLETS_VISIBLES);

/** Les routes à afficher dans la barre, dans l'ordre fixé ci-dessus ; les autres (cachées) sont ignorées */
export const routesVisibles = (routes, role = 'etudiant') =>
  ongletsDuRole(role).map((nom) => routes.find((r) => r.name === nom)).filter(Boolean);
