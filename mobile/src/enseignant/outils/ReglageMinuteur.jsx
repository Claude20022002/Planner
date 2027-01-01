// Rôle : régler la durée du minuteur sur une bande de trois roues, et lui donner un nom (MOB-30, avenant 2).
import { Text, TextInput, View } from 'react-native';
import BandeRoues from '../../formulaire/BandeRoues';
import { useMesuresRoue } from '../../formulaire/mesuresRoue';
import Roue from '../../formulaire/Roue';
import { useTheme } from '../../theme';
import { SAISIE } from '../../ui/saisie';
import { nommerMinuteur, reglerMinuteur } from './memoire';
import { DUREE_MAX_S, NOM_MAX } from './minuteur';

const HEURES_MAX = DUREE_MAX_S / 3600;
// Sous cette largeur (texte agrandi compris), « heures » et « minutes » deviennent « h » et « min »
const LARGEUR_ENTIERE = 310;

export function Duree({ tx, secondes }) {
  const { echelle, largeurEcran } = useMesuresRoue();
  const entier = largeurEcran / echelle >= LARGEUR_ENTIERE;
  const h = Math.floor(secondes / 3600);
  const m = Math.floor(secondes / 60) % 60;
  const s = secondes % 60;
  const max = h === HEURES_MAX ? 0 : 59;
  return (
    <View className="px-4">
      <BandeRoues>
        <Roue libelle={tx.heures} unite={entier ? tx.uniteHeures : () => 'h'} largeurUnite={entier ? 56 : 14} max={HEURES_MAX} valeur={h} onChanger={(n) => reglerMinuteur(n * 3600 + (n === HEURES_MAX ? 0 : m * 60 + s))} />
        <Roue libelle={tx.minutes} unite={entier ? tx.uniteMinutes : () => 'min'} largeurUnite={entier ? 68 : 34} max={max} valeur={m} onChanger={(n) => reglerMinuteur(h * 3600 + n * 60 + s)} />
        <Roue libelle={tx.secondes} unite={() => 's'} largeurUnite={14} max={max} valeur={s} onChanger={(n) => reglerMinuteur(h * 3600 + m * 60 + n)} />
      </BandeRoues>
    </View>
  );
}

export function Description({ tx, nom }) {
  const { couleurs } = useTheme();
  return (
    <View className="mx-4 flex-row flex-wrap items-center gap-x-3 rounded-petit bg-cellule px-4">
      <Text className="font-texte text-base text-lettre">{tx.description}</Text>
      <TextInput
        value={nom}
        onChangeText={nommerMinuteur}
        placeholder={tx.titre}
        placeholderTextColor={couleurs.lettreAttenuee}
        maxLength={NOM_MAX}
        returnKeyType="done"
        accessibilityLabel={tx.description}
        className="min-h-12 min-w-32 flex-1 font-texte text-lettre"
        style={[SAISIE, { textAlign: 'right' }]}
      />
    </View>
  );
}
