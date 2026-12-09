// Rôle : texte du renouveau : six tailles et une seule police, jamais de capitales ni d'espacement de
// lettres (RI-43). La couleur vient d'un rôle du thème, ou d'une teinte explicite (couleur d'un état).
import { Text } from 'react-native';
import { TEXTES } from './jetons';
import { useTheme } from './Theme';

/**
 * `variante` : titreEcran, titre, intertitre, corps, secondaire, legende, heure, compte ;
 * `role` : un rôle de couleur du thème (lettre, lettreDouce, action, surAction…) ; `teinte` : une couleur
 * explicite, qui l'emporte sur le rôle.
 */
export default function Texte({ variante = 'corps', role = 'lettre', teinte, style, children, ...props }) {
  const theme = useTheme();
  const t = TEXTES[variante] ?? TEXTES.corps;
  return (
    <Text
      style={[
        { fontFamily: t.police, fontSize: t.taille, lineHeight: t.interligne, color: teinte ?? theme[role] ?? theme.lettre },
        t.chiffres && { fontVariant: ['tabular-nums'] },
        style,
      ]}
      {...props}
    >
      {children}
    </Text>
  );
}
