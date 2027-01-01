// Rôle : absences en liste groupée, un bloc par mois. Le statut est une pastille.
import { Text, View } from 'react-native';
import Groupe from '../ui/Groupe';
import { groupesParMois } from './absences';
import { moisLibelle } from './format';
import LigneAbsence from './LigneAbsence';

/** `tx` : les phrases de l'écran (états, séance). `moisInconnu` : le titre si la date manque. `lecture` : dépôt éteint, rien à cocher. */
export default function ListeMois({ absences, langue, tx, moisInconnu, selection, onPress, lecture }) {
  return groupesParMois(absences).map(([cle, lignes]) => (
    <View key={cle || 'sans-date'} className="gap-2">
      <Text className="font-demi text-base text-lettre" accessibilityRole="header">
        {moisLibelle(cle, langue) || moisInconnu}
      </Text>
      <Groupe classe="">
        {lignes.map((absence) => (
          <LigneAbsence
            key={absence.id ?? `${cle}-${absence.date}`}
            absence={absence}
            coche={selection.includes(absence.id)}
            langue={langue}
            tx={tx}
            lecture={lecture}
            onPress={() => onPress(absence)}
          />
        ))}
      </Groupe>
    </View>
  ));
}
