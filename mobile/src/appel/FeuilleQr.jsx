// Rôle : le QR code de l'appel en grand, à montrer ou à faire circuler dans une salle sans écran (COU-22, avenant 1, lot 1) ; aucun nom n'y paraît.
import { ActivityIndicator, Text, View, useWindowDimensions } from 'react-native';
import DessinQr from '../direct/DessinQr';
import useEcranAllume from '../direct/ecranAllume';
import { useTheme } from '../theme';
import Feuille from '../verre/Feuille';
import useCodeAppel from './useCodeAppel';

const TAILLE_MAX = 420;

/** La plus grande taille qui tient : en largeur, et en hauteur sans pousser le compteur hors de l'écran. */
export const tailleQr = ({ width, height }) => Math.floor(Math.min(width - 32, height * 0.55, TAILLE_MAX));

export default function FeuilleQr({ id, compteur, fermer, tx }) {
  const { couleurs } = useTheme();
  const taille = tailleQr(useWindowDimensions());
  const { url, echec } = useCodeAppel(id);
  useEcranAllume(true);

  return (
    <Feuille titre={tx.appel.qrTitre} fermer={fermer}>
      <View className="items-center gap-3 px-4 pt-2 pb-4">
        {url ? (
          <View accessible accessibilityRole="image" accessibilityLabel={tx.appel.qrTitre}>
            <DessinQr texte={url} taille={taille} />
          </View>
        ) : (
          <View className="items-center justify-center px-4" style={{ width: taille, height: taille }}>
            {echec ? (
              <Text className="text-center font-texte text-base text-lettre" accessibilityRole="alert">{tx.appel.qrCoupe}</Text>
            ) : (
              <ActivityIndicator color={couleurs.accent} accessibilityLabel={tx.appel.qrAttente} />
            )}
          </View>
        )}
        <Text className="font-gras text-2xl text-lettre" style={{ fontVariant: ['tabular-nums'] }} maxFontSizeMultiplier={1.4}>{compteur}</Text>
        <Text className="text-center font-texte text-sm text-lettre-attenuee">{tx.appel.qrAide}</Text>
      </View>
    </Feuille>
  );
}
