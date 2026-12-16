// Rôle : une absence, son statut en pastille, et la case si le dépôt est permis.
import { Text, View } from 'react-native';
import Check from 'lucide-react-native/icons/check';
import { cochable } from '../justificatifs/regles';
import { useTheme } from '../theme';
import Appui from '../ui/Appui';
import Icone from '../ui/Icone';
import PastilleStatut from '../ui/PastilleStatut';
import { dateCourte } from './format';
import { motifAffiche } from './justificatifsC';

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
      className="gap-1 px-4 py-3"
    >
      <View className="flex-row items-center gap-3">
        <View className="flex-1 gap-1">
          <Text className="font-texte text-base text-lettre">{nom}</Text>
          <PastilleStatut>{etat}</PastilleStatut>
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
