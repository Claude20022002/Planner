// Rôle : régler la durée du minuteur sur une bande de trois roues, et lui donner un nom (MOB-30, avenant 2).
import { Text, TextInput, View } from 'react-native';
import BandeRoues from '../../formulaire/BandeRoues';
import { useMesuresRoue } from '../../formulaire/mesuresRoue';
import Roue from '../../formulaire/Roue';
import { useTheme } from '../../theme';
import { SAISIE } from '../../ui/saisie';
import { lireOutils, nommerMinuteur, reglerMinuteur } from './memoire';
import { DUREE_MAX_S, NOM_MAX } from './minuteur';

const HEURES_MAX = DUREE_MAX_S / 3600;
// Sous cette largeur (texte agrandi compris), « heures » et « minutes » deviennent « h » et « min »
const LARGEUR_ENTIERE = 310;

const decouper = (secondes) => ({ h: Math.floor(secondes / 3600), m: Math.floor(secondes / 60) % 60, s: secondes % 60 });
// Lue au moment du réglage, pas au dernier affichage : deux roues peuvent s'arrêter ensemble. Au-delà de trois heures, la durée est bornée.
const regler = (partie) => (n) => {
  const { h, m, s } = { ...decouper(lireOutils().minuteur.duree / 1000), [partie]: n };
  reglerMinuteur(h * 3600 + m * 60 + s);
};
const reglerHeures = regler('h');
const reglerMinutes = regler('m');
const reglerSecondes = regler('s');

export function Duree({ tx, secondes }) {
  const { echelle, largeurEcran } = useMesuresRoue();
  const entier = largeurEcran / echelle >= LARGEUR_ENTIERE;
  const { h, m, s } = decouper(secondes);
  const max = h === HEURES_MAX ? 0 : 59;
  return (
    <View className="px-4">
      <BandeRoues>
        <Roue libelle={tx.heures} unite={entier ? tx.uniteHeures : () => 'h'} largeurUnite={entier ? 56 : 14} max={HEURES_MAX} valeur={h} onChanger={reglerHeures} />
        <Roue libelle={tx.minutes} unite={entier ? tx.uniteMinutes : () => 'min'} largeurUnite={entier ? 68 : 34} max={max} valeur={m} onChanger={reglerMinutes} />
        <Roue libelle={tx.secondes} unite={() => 's'} largeurUnite={14} max={max} valeur={s} onChanger={reglerSecondes} />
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
