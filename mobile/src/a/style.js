import { StyleSheet, useWindowDimensions } from 'react-native';
import { couleurs as c, espaces as e, mouvement as mv, ombres as o, rayons as r, typographie as ty } from '../../../shared/charte/index.js';
import { contraste, HEXA } from '../../../shared/couleurs.js';
import { identiteEcole } from '../ecole';
import { CIBLE_TACTILE, texteSurAction, useTheme } from '../theme';
import { fondMoment } from './teinte';

/**
 * Style de la version A (plan mob-version-a.md, § 4.3) : une échelle de texte courte, les espaces,
 * les rayons et les durées de la charte (shared/charte/jetons.json), jamais une valeur en dur, et
 * une seule couleur d'accent (question 3) : la couleur principale de l'école si elle tient 4,5:1 sur
 * le fond et sur la surface du thème, sinon `bleu` de la charte en clair et `bleu-clair` en sombre.
 * L'accent sert à l'action principale, au jour choisi et aux grands chiffres ; jamais à un état.
 * Les tailles suivent la taille de texte du téléphone (rien ne coupe un texte agrandi à 200 %).
 */

const px = (rem) => Math.round(parseFloat(rem) * 16);
// Un jeton « clamp(3rem, …) » du site : sur le téléphone, sa plus petite valeur
const minimum = (valeur) => px(String(valeur).match(/[\d.]+rem/)[0]);

/**
 * Échelle de texte de A : grand chiffre, titre d'écran, titre de carte, texte, petit texte.
 * Décision de Whissy du 10 déc., après le premier rendu (texte trop grand) : grand chiffre à 40
 * (plus petite valeur de « titre-grand ») et titre d'écran à 24, valeur qu'aucun jeton n'a
 * (la charte saute de 22 à 28).
 */
export const TAILLES = {
  grandChiffre: minimum(ty['titre-grand']),
  titre: 24,
  titreCarte: px(ty['titre-gestion-petit']),
  texte: px(ty.texte),
  petit: px(ty['texte-petit']),
};

const INTERLIGNE = parseFloat(ty['interligne-texte']);

/** Espaces de la charte : xs est la moitié du premier pas */
export const ESPACE = { xs: px(e['espace-1']) / 2, s: px(e['espace-1']), m: px(e['espace-2']), l: px(e['espace-3']), xl: px(e['espace-4']) };

/**
 * Rayons : commandes et champs à 8 px, pilules (UIX-10h) ; cartes à `rayon` (20 px, A20 : plus
 * marqués), petits éléments (jours de la bande, carré d'un cours) à `rayon-petit` (12 px).
 */
export const RAYON = { commande: px(r['rayon-commande']), petit: px(r['rayon-petit']), carte: px(r.rayon), feuille: px(r.rayon), pilule: 999 };

/**
 * Ombre des cartes en thème clair (A18) : le jeton `ombre-carte` de la charte, qui détache la carte
 * blanche du fond gris clair. Le lecteur de couleurs de React Native ne lit pas « / 6% » : on écrit
 * l'opacité en nombre. Rien en sombre : la surface s'y détache déjà du fond.
 */
export const OMBRE_CARTE = o['ombre-carte'].replace(/\/\s*([\d.]+)%/g, (_, p) => `/ ${Number(p) / 100}`);

/** Durées de la charte en ms, et sa seule courbe (RI-22) */
export const DUREE = { rapide: parseFloat(mv['duree-rapide']), normale: parseFloat(mv.duree), lente: parseFloat(mv['duree-lente']) };
export const COURBE = mv['courbe-tableau'];

export const CIBLE = CIBLE_TACTILE;

/**
 * Taille d'une icône Lucide posée à côté d'un texte de taille `base` : un peu plus grande que la
 * lettre (le dessin laisse une marge dans son carré), et qui grandit avec le texte du téléphone,
 * jusqu'à 200 %. Les icônes de A accompagnent toujours un mot (RI-05, RI-20).
 */
export const tailleIcone = (base, fontScale = 1) => Math.round((base + 4) * Math.min(Math.max(fontScale, 1), 2));
export const useTailleIcone = (base = TAILLES.texte) => tailleIcone(base, useWindowDimensions().fontScale);

const MINIMUM_ACCENT = 4.5;

/** Accent de A pour un thème : l'école si elle est lisible sur ses deux fonds, sinon la charte */
export const accentA = (theme, principale = identiteEcole().couleur_principale) => {
  const { fond, cellule } = theme.couleurs;
  const lisible = HEXA.test(String(principale ?? '')) && [fond, cellule].every((f) => contraste(principale, f) >= MINIMUM_ACCENT);
  if (lisible) return principale.toUpperCase();
  return theme.sombre ? c['bleu-clair'] : c.bleu;
};

/** Couleurs de A : les tons neutres du thème, l'accent et ce qui va dessus */
export const paletteA = (theme, principale) => {
  const accent = accentA(theme, principale);
  const { fond, cellule, lettre, lettreAttenuee, filet } = theme.couleurs;
  return { ombre: theme.sombre ? null : OMBRE_CARTE, fond, surface: cellule, texte: lettre, texteAttenue: lettreAttenuee, filet, accent, surAccent: texteSurAction(accent), fondMoment: fondMoment(accent, theme.couleurs, theme.sombre) };
};

const fabriquer = (theme) => {
  const p = paletteA(theme);
  const { polices } = theme;
  return {
    palette: p,
    textes: StyleSheet.create({
      grandChiffre: { fontFamily: polices.panneauGras, fontSize: TAILLES.grandChiffre, color: p.accent, fontVariant: ['tabular-nums'] },
      unite: { fontFamily: polices.panneauMoyen, fontSize: TAILLES.texte, color: p.texte },
      titre: { fontFamily: polices.panneauGras, fontSize: TAILLES.titre, color: p.texte },
      titreCarte: { fontFamily: polices.texteGras, fontSize: TAILLES.titreCarte, color: p.texte },
      texte: { fontFamily: polices.texte, fontSize: TAILLES.texte, lineHeight: Math.round(TAILLES.texte * INTERLIGNE), color: p.texte },
      attenue: { fontFamily: polices.texte, fontSize: TAILLES.texte, lineHeight: Math.round(TAILLES.texte * INTERLIGNE), color: p.texteAttenue },
      petit: { fontFamily: polices.texte, fontSize: TAILLES.petit, color: p.texteAttenue },
      petitFort: { fontFamily: polices.texteGras, fontSize: TAILLES.petit, color: p.texte },
    }),
  };
};

// Une fois par thème : l'identité de l'école est lue au lancement, avant le premier écran
const parTheme = new Map();

/** Palette et styles de texte de A pour le thème courant : `const { palette, textes } = useStyleA()` */
export const useStyleA = () => {
  const theme = useTheme();
  if (!parTheme.has(theme.id)) parTheme.set(theme.id, fabriquer(theme));
  return parTheme.get(theme.id);
};
