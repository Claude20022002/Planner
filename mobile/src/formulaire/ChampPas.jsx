// Rôle : un nombre qui se règle par pas, avec moins et plus : points d'une question, essais, temps. Le lecteur d'écran l'ajuste d'un glissé.
import { Text, View } from 'react-native';
import { useTranslation } from 'react-i18next';
import Minus from 'lucide-react-native/icons/minus';
import Plus from 'lucide-react-native/icons/plus';
import { useTheme } from '../theme';
import Appui from '../ui/Appui';
import Icone from '../ui/Icone';

/** `affiche` : la valeur en toutes lettres (« Sans limite », « 15 min ») ; `pas` : l'écart entre deux valeurs */
export default function ChampPas({ libelle, valeur, affiche, min = 0, max, pas = 1, onChanger }) {
  const { t } = useTranslation();
  const { couleurs } = useTheme();
  const lu = affiche ?? String(valeur);
  const aller = (sens) => {
    const suivante = Math.min(max, Math.max(min, valeur + sens * pas));
    if (suivante !== valeur) onChanger(suivante);
  };
  const touche = (sens, icone, nom, bloque) => (
    <Appui onPress={() => aller(sens)} disabled={bloque} accessible={false} testID={`${nom} ${libelle}`} className={`h-12 w-12 items-center justify-center ${bloque ? 'opacity-30' : ''}`}>
      <Icone de={icone} taille={20} couleur={couleurs.lettre} />
    </Appui>
  );
  return (
    <View
      className="min-h-12 flex-row flex-wrap items-center gap-x-3"
      accessible
      accessibilityRole="adjustable"
      accessibilityLabel={libelle}
      accessibilityValue={{ text: lu }}
      accessibilityActions={[{ name: 'increment', label: t('app.commun.plus') }, { name: 'decrement', label: t('app.commun.moins') }]}
      onAccessibilityAction={(e) => aller(e.nativeEvent.actionName === 'increment' ? 1 : -1)}
    >
      <Text className="grow basis-32 font-texte text-base text-lettre">{libelle}</Text>
      <View className="flex-row items-center rounded-commande border border-filet">
        {touche(-1, Minus, 'moins', valeur <= min)}
        <Text className="min-w-12 text-center font-demi text-base text-lettre" style={{ fontVariant: ['tabular-nums'] }}>{lu}</Text>
        {touche(1, Plus, 'plus', valeur >= max)}
      </View>
    </View>
  );
}
