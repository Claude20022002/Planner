// Rôle : pastilles du parcours d’une demande (A5). L’étape en cours est nommée ; le lecteur d’écran dit le rang.
import { Text, View } from 'react-native';
import { etapeDite, pastillesDe } from './etapesDemande';

/** `etat` : l’état renvoyé par le serveur. Hors parcours, rien n’est dessiné. */
export default function FriseDemande({ etat, tx, langue }) {
  const pastilles = pastillesDe(etat);
  if (!pastilles.length) return null;
  const dite = etapeDite(langue, etat);
  return (
    <View accessibilityLabel={dite} className="gap-1">
      <View className="flex-row items-center gap-1" importantForAccessibility="no-hide-descendants" accessibilityElementsHidden>
        {pastilles.map((pastille) => (
          <View
            key={pastille.etat}
            className={`h-2.5 w-2.5 rounded-pilule ${pastille.atteinte ? 'bg-accent' : 'bg-filet'}`}
          />
        ))}
      </View>
      <Text className="font-demi text-sm text-lettre">{tx.etats[etat]}</Text>
    </View>
  );
}
