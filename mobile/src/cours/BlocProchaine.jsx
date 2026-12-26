// Rôle : prochaine séance d'un cours (MOB-24) : jour, heure et salle, sur la couleur d'action ; au toucher, la fiche de la séance.
import { Text, View } from 'react-native';
import { heure, jour } from '../quand';
import Appui from '../ui/Appui';

const LONG = { weekday: 'long', day: 'numeric', month: 'short' };
const majuscule = (texte) => texte.charAt(0).toUpperCase() + texte.slice(1);

function Case({ libelle, valeur }) {
  return (
    <View className="shrink">
      <Text className="font-texte text-sm text-sur-accent">{libelle}</Text>
      <Text className="font-gras text-lg text-sur-accent">{valeur}</Text>
    </View>
  );
}

/** `prochaine` : prochaineDuCours(…) ; sans `onPress` (séance absente de l'emploi du temps lu), le bloc se lit seulement */
export default function BlocProchaine({ prochaine, tx, langue, onPress }) {
  if (!prochaine) return null;
  const quand = majuscule([jour(prochaine.date, langue, LONG), heure(prochaine.heure, langue)].filter(Boolean).join(', '));
  const contenu = (
    <>
      <Case libelle={tx.titre} valeur={quand} />
      {prochaine.salle ? <Case libelle={tx.salle} valeur={prochaine.salle} /> : null}
    </>
  );
  const forme = 'min-h-16 flex-row flex-wrap justify-between gap-3 rounded-carte bg-accent px-4 py-3';
  const lu = `${tx.titre}. ${[quand, prochaine.salle && `${tx.salle} ${prochaine.salle}`].filter(Boolean).join(', ')}`;
  if (!onPress) return <View accessible accessibilityLabel={lu} className={`mx-4 ${forme}`}>{contenu}</View>;
  return <Appui onPress={onPress} accessibilityRole="button" accessibilityLabel={lu} accessibilityHint={tx.aide} exterieur="mx-4" className={forme}>{contenu}</Appui>;
}
