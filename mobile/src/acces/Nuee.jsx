// Rôle : nuée décorative au-dessus des écrans d'accès (MOB-17, piste A). Fixe, sans toucher,
// hors du lecteur d'écran. Retirée dès l'échelle 1,3 ou sous 360 px de large.
import { I18nManager, View, useWindowDimensions } from 'react-native';
import { Pictogramme } from './pictogrammes';

/** Cadre des maquettes. À une autre largeur, positions et côtés sont multipliés par largeur / 390. */
export const CADRE = 390;
/** Sous cette largeur, la nuée disparaît et le contenu reprend la place d'aujourd'hui. */
export const SEUIL_LARGEUR = 360;
/** Même seuil que le repli du Planning : au-delà, la bande est retirée. */
export const SEUIL_ECHELLE = 1.3;
/** Marge haute d'aujourd'hui, sous la zone sûre, quand la nuée n'est pas là. */
export const MARGE_SANS_NUEE = 32;

/** Hauteur de bande et début du contenu, en pixels dans le cadre de 390. */
export const BANDES = {
  adresse: { hauteur: 280, contenu: 300 },
  connexion: { hauteur: 146, contenu: 135 },
};

/** Nom, x, y, côté, rotation. Adresse : bande haute. Connexion : bande basse, « Se connecter » reste visible. */
export const PIECES = {
  adresse: [
    ['cahier', 18, 46, 58, 10],
    ['etoile', 92, 38, 42, -8],
    ['crayon', 138, 52, 86, -32],
    ['horloge', 248, 42, 78, 5],
    ['livre', 28, 128, 74, -7],
    ['cloche', 124, 150, 68, 8],
    ['toque', 206, 138, 78, -6],
    ['calendrier', 292, 156, 70, 9],
  ],
  connexion: [
    ['etoile', 14, 40, 34, -10],
    ['livre', 54, 46, 48, 7],
    ['crayon', 112, 36, 62, -34],
    ['horloge', 186, 40, 52, 4],
    ['toque', 250, 44, 50, -8],
    ['cloche', 318, 58, 46, 12],
    ['calendrier', 22, 92, 44, 8],
    ['cahier', 312, 108, 44, -8],
  ],
};

export const facteur = (largeur) => largeur / CADRE;

/** Vraie tant que la largeur et l'échelle du texte laissent la place au bouton. */
export const nueeVisible = (largeur, echelle) => largeur >= SEUIL_LARGEUR && (Number(echelle) || 1) < SEUIL_ECHELLE;

/** Début du contenu : le chiffre du plan, à l'échelle de la largeur ; sinon la place d'aujourd'hui. */
export const debutContenu = (variante, largeur, echelle, margeHaut) => {
  if (!nueeVisible(largeur, echelle)) return margeHaut + MARGE_SANS_NUEE;
  return BANDES[variante].contenu * facteur(largeur);
};

/** Positions à l'écran. La rotation ne se met pas à l'échelle. */
export const placer = (variante, largeur) => {
  const k = facteur(largeur);
  return PIECES[variante].map(([nom, x, y, cote, rotation]) => ({
    nom, x: x * k, y: y * k, cote: cote * k, rotation,
  }));
};

/**
 * Bande posée en absolu, derrière le formulaire. En droite à gauche, toute la bande est miroir.
 * Les pictogrammes ne reçoivent pas les touchers et ne sont pas lus.
 */
export default function Nuee({ variante }) {
  const { width, fontScale } = useWindowDimensions();
  if (!nueeVisible(width, fontScale) || !PIECES[variante]) return null;
  const k = facteur(width);
  const bas = Math.max(BANDES[variante].hauteur, ...PIECES[variante].map(([, , y, cote]) => y + cote));
  return (
    <View
      pointerEvents="none"
      accessible={false}
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      style={{
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        height: bas * k,
        direction: 'ltr',
        transform: I18nManager.isRTL ? [{ scaleX: -1 }] : undefined,
      }}
    >
      {placer(variante, width).map((piece) => (
        <View
          key={piece.nom}
          style={{
            position: 'absolute',
            left: piece.x,
            top: piece.y,
            transform: [{ rotate: `${piece.rotation}deg` }],
          }}
        >
          <Pictogramme nom={piece.nom} cote={piece.cote} />
        </View>
      ))}
    </View>
  );
}
