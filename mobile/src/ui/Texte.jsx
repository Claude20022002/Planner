import { Text } from 'react-native';
import { creerStyles } from '../theme';

/**
 * Texte de l'étude du style (§ 5.1) : les six styles de l'échelle, à la place des tailles écrites
 * à la main. `attenue` prend la couleur secondaire. Les titres sont annoncés comme tels.
 */
export const VARIANTES = ['titreEcran', 'titre', 'intertitre', 'texte', 'petit', 'legende'];
const TITRES = new Set(['titreEcran', 'titre', 'intertitre']);

export default function Texte({ variante = 'texte', attenue = false, style, children, ...texte }) {
  const styles = useStyles();
  return (
    <Text
      style={[styles[variante] ?? styles.texte, attenue && styles.attenue, style]}
      accessibilityRole={TITRES.has(variante) ? 'header' : undefined}
      maxFontSizeMultiplier={1.4}
      {...texte}
    >
      {children}
    </Text>
  );
}

const useStyles = creerStyles((t) => {
  const corps = (taille, police = t.polices.texte) => ({ color: t.couleurs.lettre, fontFamily: police, fontSize: t.texte[taille], lineHeight: Math.round(t.texte[taille] * 1.4) });
  return {
    titreEcran: { ...corps('titreEcran', t.polices.panneauGras), lineHeight: 34 },
    titre: { ...corps('titre', t.polices.panneauGras), lineHeight: 28 },
    intertitre: corps('intertitre', t.polices.panneau),
    texte: corps('texte'),
    petit: corps('petit'),
    legende: corps('legende'),
    attenue: { color: t.couleurs.lettreAttenuee },
  };
});
