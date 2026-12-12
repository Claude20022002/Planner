// Rôle : une absence, son état en icône et en texte, et la case si le dépôt est permis.
import { Text, View } from 'react-native';
import CalendarX from 'lucide-react-native/icons/calendar-x';
import Check from 'lucide-react-native/icons/check';
import CircleAlert from 'lucide-react-native/icons/circle-alert';
import CircleCheck from 'lucide-react-native/icons/circle-check';
import CircleX from 'lucide-react-native/icons/circle-x';
import Hourglass from 'lucide-react-native/icons/hourglass';
import { cochable } from '../justificatifs/regles';
import { useTheme } from '../theme';
import Appui from '../ui/Appui';
import Icone from '../ui/Icone';
import { dateCourte } from './format';
import { motifAffiche } from './justificatifsC';

const ICONES = {
  a_justifier: CircleAlert,
  en_attente: Hourglass,
  justifiee: CircleCheck,
  refusee: CircleX,
  delai_depasse: CalendarX,
};

export default function LigneAbsence({ absence, coche, langue, tx, onPress }) {
  const { couleurs } = useTheme();
  const peut = cochable(absence);
  const etat = tx.etats[absence.etat] || absence.etat;
  const motif = motifAffiche(absence);
  const nom = [dateCourte(absence.date, langue), absence.heure_debut, absence.course || tx.seance].filter(Boolean).join(', ');
  return (
    <Appui
      onPress={peut ? onPress : undefined}
      disabled={!peut}
      accessibilityRole="checkbox"
      accessibilityState={{ checked: coche, disabled: !peut }}
      accessibilityLabel={motif ? `${nom}, ${etat}, ${motif}` : `${nom}, ${etat}`}
      className="gap-1 rounded-petit bg-cellule px-4 py-3"
    >
      <View className="flex-row items-center gap-3">
        <Icone de={ICONES[absence.etat] || CircleAlert} couleur={couleurs.lettre} />
        <View className="flex-1 gap-0.5">
          <Text className="font-texte text-base text-lettre">{nom}</Text>
          <Text className="font-demi text-sm text-lettre">{etat}</Text>
        </View>
        {peut ? (
          <View className={`h-6 w-6 items-center justify-center rounded-petit border-2 ${coche ? 'border-accent bg-accent' : 'border-lettre'}`}>
            {coche ? <Icone de={Check} taille={16} couleur={couleurs.surAccent || couleurs.fond} /> : null}
          </View>
        ) : null}
      </View>
      {motif ? <Text className="font-texte text-sm text-lettre">{motif}</Text> : null}
    </Appui>
  );
}
