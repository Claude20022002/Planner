// Rôle : enseignants d'un cours (MOB-24) : photo ou initiales, nom, trois lignes de biographie ; au toucher, la fiche complète. Sans rien de plus que le nom, la ligne ne s'ouvre pas.
import { Text, View } from 'react-native';
import Appui from '../ui/Appui';
import { aUneFiche, nomDe } from './ficheCours';
import Partie from './Partie';
import PhotoEnseignant from './PhotoEnseignant';

const FORME = 'flex-row items-start gap-4 px-4 py-4';

function LigneEnseignant({ enseignant, tx, onPress }) {
  const nom = nomDe(enseignant);
  const contenu = (
    <>
      <PhotoEnseignant enseignant={enseignant} />
      <View className="min-h-16 flex-1 justify-center gap-1">
        <Text className="font-demi text-base text-lettre">{nom}</Text>
        {enseignant.presentation ? <Text className="font-texte text-sm text-lettre" numberOfLines={3}>{enseignant.presentation}</Text> : null}
        {onPress ? <Text className="font-demi text-sm text-accent">{tx.voirFiche}</Text> : null}
      </View>
    </>
  );
  if (!onPress) return <View accessible accessibilityLabel={nom} className={FORME}>{contenu}</View>;
  return (
    <Appui onPress={onPress} accessibilityRole="button" accessibilityLabel={[nom, enseignant.presentation].filter(Boolean).join('. ')} accessibilityHint={tx.voirFiche} className={FORME}>
      {contenu}
    </Appui>
  );
}

export default function BlocEnseignant({ enseignants, tx, onOuvrir }) {
  if (!enseignants.length) return null;
  return (
    <Partie titre={enseignants.length > 1 ? tx.titrePluriel : tx.titre}>
      {enseignants.map((e) => <LigneEnseignant key={e.id_user} enseignant={e} tx={tx} onPress={aUneFiche(e) ? () => onOuvrir(e) : undefined} />)}
    </Partie>
  );
}
