// Rôle : champ de formulaire commun : libellé au-dessus, puis l'erreur ou l'aide en dessous, et le compteur si le texte a une longueur attendue (leçons L5 et L11).
import { Text, TextInput, View } from 'react-native';
import { useTheme } from '../theme';
import ErreurAction from '../ui/ErreurAction';
import { SAISIE } from '../ui/saisie';

/** Libellé d'un champ, d'un choix ou d'une date */
export function Libelle({ children }) {
  return <Text className="font-texte text-sm text-lettre-attenuee">{children}</Text>;
}

/** Sous un champ : l'erreur prend la place de l'aide. Elle est muette ici : useErreursChamps l'annonce. */
export function SousChamp({ aide, erreur }) {
  if (erreur) return <ErreurAction compact muette>{erreur}</ErreurAction>;
  return aide ? <Text className="font-texte text-sm leading-5 text-lettre-attenuee">{aide}</Text> : null;
}

/**
 * `aide` : l'exemple ou la règle, toujours visible (jamais seule dans le texte grisé) ; `compteur` : montre « 12 / 3000 » ;
 * `court` : deux lignes au lieu de cinq ;
 * `surPlace` : reçoit la position du champ, pour y revenir quand il est en erreur. Le reste va au TextInput.
 */
export default function ChampTexte({ libelle, aide, erreur, compteur = false, surPlace, multiline = false, court = false, className = '', ...props }) {
  const { couleurs } = useTheme();
  return (
    <View className="gap-1" onLayout={surPlace}>
      <Libelle>{libelle}</Libelle>
      <TextInput
        multiline={multiline}
        textAlignVertical={multiline ? 'top' : 'center'}
        placeholderTextColor={couleurs.lettreAttenuee}
        accessibilityLabel={libelle}
        accessibilityHint={erreur || aide}
        className={`rounded-commande border bg-cellule px-3 font-texte text-lettre ${erreur ? 'border-annule' : 'border-filet'} ${multiline ? `${court ? 'min-h-20' : 'min-h-36'} py-3 text-base` : 'min-h-12'} ${className}`}
        style={multiline ? undefined : SAISIE}
        {...props}
      />
      <View className="flex-row items-start gap-3">
        <View className="flex-1"><SousChamp aide={aide} erreur={erreur} /></View>
        {compteur ? <Text className="font-texte text-sm text-lettre-attenuee" style={{ fontVariant: ['tabular-nums'] }}>{`${String(props.value ?? '').length} / ${props.maxLength}`}</Text> : null}
      </View>
    </View>
  );
}
