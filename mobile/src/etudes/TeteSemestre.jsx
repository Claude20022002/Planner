// Rôle : tête d'un semestre publié (moyenne, crédits, décision) et ligne d'un module.
import { Text, View } from 'react-native';
import PastilleStatut from '../ui/PastilleStatut';

/** Gros chiffre, puis les crédits, puis la décision en pastille. */
export function TeteSemestre({ titre, date, moyenne, credits, decision }) {
  return (
    <View className="gap-1">
      {titre ? <Text className="font-demi text-base text-lettre">{titre}</Text> : null}
      {date ? <Text className="font-texte text-sm text-lettre-attenuee">{date}</Text> : null}
      <Text className="font-gras text-3xl text-lettre" style={{ fontVariant: ['tabular-nums'] }} maxFontSizeMultiplier={1.3}>{moyenne}</Text>
      {credits ? <Text className="font-texte text-base text-lettre">{credits}</Text> : null}
      {decision ? <PastilleStatut>{decision}</PastilleStatut> : null}
    </View>
  );
}

/** Une ligne de la liste groupée : le module, sa note à droite. */
export function LigneModule({ libelle, note, etat, credits }) {
  return (
    <View className="min-h-12 flex-row items-center gap-3 px-4 py-3">
      <View className="flex-1 gap-1">
        <Text className="font-demi text-base text-lettre">{libelle}</Text>
        {credits ? <Text className="font-texte text-sm text-lettre-attenuee">{credits}</Text> : null}
        {etat ? <PastilleStatut>{etat}</PastilleStatut> : null}
      </View>
      <Text className="font-demi text-base text-lettre">{note}</Text>
    </View>
  );
}
