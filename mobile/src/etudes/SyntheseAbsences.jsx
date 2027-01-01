// Rôle : nombre d'absences et durée totale, en tête de la liste (MOB-31).
import { Text, View } from 'react-native';
import { dureeLisible, syntheseHeures } from './absences';
import { remplir } from './textes';

function Chiffre({ valeur, libelle }) {
  return (
    <View
      accessible
      accessibilityLabel={`${valeur}, ${libelle}`}
      className="flex-1 gap-1 rounded-petit bg-cellule px-4 py-3"
    >
      <Text className="font-gras text-2xl text-lettre" style={{ fontVariant: ['tabular-nums'] }} maxFontSizeMultiplier={1.3}>{valeur}</Text>
      <Text className="font-texte text-sm text-lettre">{libelle}</Text>
    </View>
  );
}

/** La part justifiée n'est écrite que s'il y en a une. */
export default function SyntheseAbsences({ absences, tx, langue }) {
  const { justifiees, nonJustifiees } = syntheseHeures(absences);
  return (
    <View className="gap-2">
      <View className="flex-row gap-3">
        <Chiffre valeur={String(absences.length)} libelle={absences.length > 1 ? tx.nombrePlusieurs : tx.nombreUne} />
        <Chiffre valeur={dureeLisible(justifiees + nonJustifiees, langue)} libelle={tx.dureeTotale} />
      </View>
      {justifiees > 0 ? (
        <Text className="font-texte text-base text-lettre">{remplir(tx.dontJustifiees, { duree: dureeLisible(justifiees, langue) })}</Text>
      ) : null}
    </View>
  );
}
