// Rôle : rangée de « Mes cours » (MOB-24) : la date de la prochaine séance, le nom du cours, l'enseignant, l'heure et la salle, puis une nouveauté au plus.
import { Text, View } from 'react-native';
import { dateLongue } from '../etudes/format';
import { heure, jour } from '../quand';
import Appui from '../ui/Appui';
import { nomsEnseignants } from './ficheCours';
import { Chevron } from './Partie';

/** « lun. 28 déc. » sur trois lignes ; l'étiquette de la rangée dit la date entière */
function DateSeance({ date, langue }) {
  return (
    <View className="min-w-12 items-center">
      <Text className="font-texte text-xs text-lettre-attenuee">{jour(date, langue, { weekday: 'short' })}</Text>
      <Text className="font-demi text-2xl text-accent">{Number(date.slice(8, 10))}</Text>
      <Text className="font-texte text-xs text-lettre-attenuee">{jour(date, langue, { month: 'short' })}</Text>
    </View>
  );
}

/** `seance` : la prochaine séance, ou rien ; `nouveaute` : la phrase à montrer, dite en texte (RI-20) */
export default function CarteCours({ cours, seance, nouveaute, langue, onPress }) {
  const noms = nomsEnseignants(cours.enseignants).join(', ');
  const lieu = seance ? [heure(seance.heure_debut, langue), seance.salle].filter(Boolean).join(', ') : '';
  const lu = [cours.nom_cours, noms, seance && dateLongue(seance.date, langue), lieu, nouveaute].filter(Boolean).join(', ');
  return (
    <Appui onPress={onPress} accessibilityRole="button" accessibilityLabel={lu} className="min-h-16 flex-row items-center gap-4 px-4 py-3">
      {seance ? <DateSeance date={seance.date} langue={langue} /> : null}
      <View className="flex-1 gap-1">
        <Text className="font-demi text-base text-lettre" numberOfLines={2}>{cours.nom_cours}</Text>
        {noms ? <Text className="font-texte text-sm text-lettre-attenuee">{noms}</Text> : null}
        {lieu ? <Text className="font-texte text-sm text-lettre-attenuee">{lieu}</Text> : null}
        {nouveaute ? <Text className="font-demi text-sm text-accent">{nouveaute}</Text> : null}
      </View>
      <Chevron />
    </Appui>
  );
}
