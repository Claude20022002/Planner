// Rôle : heures justifiées et non justifiées, en tête de la liste des absences.
import { Text, View } from 'react-native';
import { syntheseHeures, texteHeures } from './absences';

function Chiffre({ minutes, libelle, langue }) {
  const valeur = texteHeures(minutes, langue);
  return (
    <View
      accessible
      accessibilityLabel={`${valeur}, ${libelle}`}
      className="flex-1 gap-1 rounded-petit bg-cellule px-4 py-3"
    >
      <Text className="font-gras text-3xl text-lettre" style={{ fontVariant: ['tabular-nums'] }} maxFontSizeMultiplier={1.3}>{valeur}</Text>
      <Text className="font-texte text-sm text-lettre">{libelle}</Text>
    </View>
  );
}

/** Deux chiffres : les séances justifiées, et les autres. */
export default function SyntheseAbsences({ absences, tx, langue }) {
  const { justifiees, nonJustifiees } = syntheseHeures(absences);
  return (
    <View className="flex-row gap-3">
      <Chiffre minutes={justifiees} libelle={tx.heuresJustifiees} langue={langue} />
      <Chiffre minutes={nonJustifiees} libelle={tx.heuresNonJustifiees} langue={langue} />
    </View>
  );
}
