// Rôle : liste de cartes de la bibliothèque (cours, modules, documents). La pastille reprend la couleur de ligne du module.
import { Text, useWindowDimensions, View } from 'react-native';
import { useTheme } from '../theme';
import Appui from '../ui/Appui';
import Icone from '../ui/Icone';

const MARGE = 16;
const ECART = 14;
const LIVRES_PAR_PLANCHE = 3;

/**
 * Largeur encore lue par l'écran d'un cours, qui passe `largeur` à chaque carte.
 * Les cartes du nouveau style prennent toute la largeur : la valeur n'est plus utilisée ici.
 */
export const useLargeurCouverture = () => {
  const { width } = useWindowDimensions();
  return Math.floor((Math.min(width, 640) - 2 * MARGE - (LIVRES_PAR_PLANCHE - 1) * ECART) / LIVRES_PAR_PLANCHE);
};

/** `marque` : { icone, texte }, écrite à côté de l'étiquette (« Sur le téléphone ») */
export function Couverture({ titre, etiquette, marque, pied, couleur, onPress, disabled, accessibilityLabel, accessibilityHint }) {
  const { couleurs } = useTheme();
  const corps = (
    <>
      <View className="h-10 w-2 rounded-pilule" style={{ backgroundColor: couleur || couleurs.filet }} />
      <View className="flex-1">
        {etiquette || marque ? (
          <View className="flex-row flex-wrap items-center gap-x-3">
            {etiquette ? <Text className="font-texte text-sm text-lettre-attenuee" numberOfLines={1}>{etiquette}</Text> : null}
            {marque ? (
              <View className="flex-row items-center gap-1">
                <Icone de={marque.icone} taille={14} couleur={couleurs.lettreAttenuee} />
                <Text className="font-texte text-sm text-lettre-attenuee">{marque.texte}</Text>
              </View>
            ) : null}
          </View>
        ) : null}
        <Text className="font-demi text-base text-lettre" numberOfLines={3}>{titre}</Text>
        {pied ? <Text className="mt-0.5 font-texte text-sm text-lettre-attenuee" numberOfLines={2}>{pied}</Text> : null}
      </View>
    </>
  );
  const classe = `min-h-16 flex-row items-center gap-3 rounded-petit bg-cellule px-4 py-3 ${disabled ? 'opacity-40' : ''}`;
  if (!onPress) {
    return (
      <View className={classe} accessibilityLabel={accessibilityLabel ?? titre}>
        {corps}
      </View>
    );
  }
  return (
    <Appui
      onPress={onPress}
      disabled={disabled}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel ?? titre}
      accessibilityHint={accessibilityHint}
      accessibilityState={{ disabled: Boolean(disabled) }}
      className={classe}
    >
      {corps}
    </Appui>
  );
}

/** Empile les cartes, avec un espace régulier. `largeur` reçu par une carte est ignoré. */
export default function Etagere({ children, accessibilityLabel }) {
  return (
    <View accessibilityLabel={accessibilityLabel} className="gap-3 px-4">
      {children}
    </View>
  );
}
