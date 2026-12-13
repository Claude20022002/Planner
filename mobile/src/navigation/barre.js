// Rôle : mesures et règles de la barre d'onglets flottante (avenant 2, § 10, revue après l'essai du 9 déc.) ; sans écran, donc testées seules.
import { DUREE_RAPIDE_MS } from '../ui/mouvement';

/**
 * Onglets de la barre, dans l'ordre (avenant 5, § 3.1) : Aujourd'hui · Planning · Scanner · Applications · Compte.
 * Études et Ressources sont des groupes de la feuille Applications ; la bibliothèque et les jeux, des pages de la pile.
 */
export const ONGLETS_VISIBLES = ['index', 'semaine', 'scan', 'applications', 'compte'];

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
/** Taille des libellés d'onglet de Material 3 ; jamais moins (audit MOB-15, G1-1) */
export const TAILLE_LIBELLE = 12;
/** Le réglage de texte du téléphone est suivi jusque-là, tant que les cinq libellés tiennent en entier */
export const AGRANDISSEMENT_MAX = 1.3;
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
const ETROITES = /[ijltrf'’I .]/;

/** Largeur d'un libellé, un peu au-dessus de la mesure faite sur la police (Inter demi-gras, cinq libellés, 12 déc.) */
export const largeurLibelle = (libelle, taille = TAILLE_LIBELLE) => somme([...String(libelle)].map((lettre) => (ETROITES.test(lettre) ? 0.36 : 0.61))) * taille;

/** Place qu'il faut à un onglet : celle de son libellé, jamais moins que la largeur d'un doigt */
const besoin = (libelle, echelle) => Math.max(LARGEUR_MIN_ONGLET, largeurLibelle(libelle, TAILLE_LIBELLE * echelle));

/** Agrandissement des libellés : le réglage du téléphone, plafonné, réduit seulement pour que les cinq tiennent en entier */
export const echelleLibelles = (libelles, largeur, reglage = 1) => {
  const voulue = Math.min(Math.max(reglage || 1, 1), AGRANDISSEMENT_MAX);
  const place = largeur - 2 * PAD_PILULE;
  // Par pas de 1 % : la largeur minimale d'un onglet empêche un calcul direct
  for (let pas = Math.round(voulue * 100); pas > 100; pas -= 1) {
    if (somme(libelles.map((l) => besoin(l, pas / 100))) <= place) return pas / 100;
  }
  return 1;
};

/**
 * Largeur de chaque colonne : cinq parts égales quand chaque libellé tient dans la sienne ; sinon (écran
 * étroit ou texte agrandi), chacun reçoit sa place et le reste est partagé. Aucun libellé n'est coupé ni réduit.
 */
export const colonnesOnglets = (libelles, largeur, echelle = 1) => {
  const place = largeur - 2 * PAD_PILULE;
  const part = place / libelles.length;
  const besoins = libelles.map((l) => besoin(l, echelle));
  if (besoins.every((b) => b <= part)) return besoins.map(() => part);
  const total = somme(besoins);
  if (total >= place) return besoins.map((b) => (b * place) / total);
  return besoins.map((b) => b + (place - total) / libelles.length);
};

/** Position horizontale de la pastille sous l'onglet `index`, dans une rangée de ces `colonnes` */
export const xPastille = (index, colonnes) => PAD_PILULE + somme(colonnes.slice(0, index)) + (colonnes[index] - PASTILLE.largeur) / 2;

/** Transition des écrans d'onglet : léger décalage, rien si le téléphone demande moins de mouvement */
export const animationOnglets = (reduire) => (reduire ? 'none' : 'shift');

/** Écart sous la pilule : proche de la zone sûre du bas sur iPhone, jamais moins de 12 px */
export const ecartBas = (insetBas = 0) => Math.max(insetBas - 8, 12);

/** Hauteur que la pilule occupe depuis le bas de l'écran : le contenu d'un onglet laisse cette place */
export const hauteurOnglets = (insetBas = 0) => PILULE_H + ecartBas(insetBas);

/** Marge entre la pilule et chaque bord de l'écran */
export const margeCote = (largeurEcran) => (largeurEcran < ECRAN_ETROIT ? MARGE_COTE_ETROIT : MARGE_COTE);

/** Largeur de la rangée d'onglets sur un écran de cette largeur */
export const largeurRangee = (largeurEcran) => largeurEcran - 2 * margeCote(largeurEcran);

/**
 * Place d'un onglet dans la rangée : la largeur de sa colonne. Objet fixe, posé sur une vue simple : le
 * style-fonction d'un Pressable n'était pas appliqué sur téléphone (9 déc.).
 */
export const styleOnglet = (largeur) => ({ flexGrow: 0, flexShrink: 1, flexBasis: largeur });

/** Les routes à afficher dans la barre, dans l'ordre fixé ci-dessus ; les autres (cachées) sont ignorées */
export const routesVisibles = (routes) => ONGLETS_VISIBLES.map((nom) => routes.find((r) => r.name === nom)).filter(Boolean);
