// Rôle : une absence, ses heures, son type de séance, son statut en pastille, et la case si le dépôt est permis.
import { Text, View } from 'react-native';
import Check from 'lucide-react-native/icons/check';
import { cochable } from '../justificatifs/regles';
import { useTheme } from '../theme';
import Appui from '../ui/Appui';
import Icone from '../ui/Icone';
import PastilleStatut from '../ui/PastilleStatut';
import { plageLue, plageVisible, typeSeance } from './absences';
import { dateCourte } from './format';
import { motifAffiche } from './justificatifsC';

export default function LigneAbsence({ absence, coche, langue, tx, onPress, lecture = false }) {
  const { couleurs } = useTheme();
  const peut = cochable(absence);
  const etat = tx.etats[absence.etat] || absence.etat;
  const motif = motifAffiche(absence);
  const cours = absence.course || tx.seance;
  const type = typeSeance(absence.type_seance);
  const visible = [dateCourte(absence.date, langue), plageVisible(absence.heure_debut, absence.heure_fin, langue), cours].filter(Boolean).join(', ');
  const lue = [dateCourte(absence.date, langue), plageLue(absence.heure_debut, absence.heure_fin, langue), cours, type].filter(Boolean).join(', ');
  const etiquette = [lue, etat, motif].filter(Boolean).join(', ');
  const Cadre = lecture ? View : Appui;
  const acces = lecture ? { accessible: true } : {
    onPress: peut ? onPress : undefined,
    disabled: !peut,
    accessibilityRole: 'checkbox',
    accessibilityState: { checked: coche, disabled: !peut },
  };
  return (
    <Cadre {...acces} accessibilityLabel={etiquette} className="gap-1 px-4 py-3">
      <View className="flex-row items-center gap-3">
        <View className="flex-1 gap-1">
          <Text className="font-texte text-base text-lettre">
            {visible}
            {type ? <Text className="font-texte text-sm text-lettre-attenuee">{` ${type}`}</Text> : null}
          </Text>
          <PastilleStatut>{etat}</PastilleStatut>
        </View>
        {peut ? (
          <View className={`h-6 w-6 items-center justify-center rounded-petit border-2 ${coche ? 'border-accent bg-accent' : 'border-lettre'}`}>
            {coche ? <Icone de={Check} taille={16} couleur={couleurs.surAccent || couleurs.fond} /> : null}
          </View>
        ) : null}
      </View>
      {motif ? <Text className="font-texte text-sm text-lettre">{motif}</Text> : null}
    </Cadre>
  );
}
