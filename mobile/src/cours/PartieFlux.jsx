// Rôle : partie « Flux » d'un cours : sondages ouverts en tête, puis les supports et documents des 30 derniers jours ; les annonces restent dans Alertes (Q4).
import { Text, View } from 'react-native';
import FileText from 'lucide-react-native/icons/file-text';
import Library from 'lucide-react-native/icons/library';
import Link from 'lucide-react-native/icons/link';
import { useTheme } from '../theme';
import Appui from '../ui/Appui';
import Icone from '../ui/Icone';
import { dateCourte } from '../etudes/format';
import SondagesOuverts from './SondagesOuverts';

const ICONES = { support: FileText, lien: Link, document: Library };

function Ligne({ element, tx, langue, onPress }) {
  const { couleurs } = useTheme();
  const quand = tx.le.replace('{{genre}}', tx[element.genre]).replace('{{date}}', dateCourte(new Date(element.date).toISOString(), langue));
  const detail = element.groupe ? `${quand}, ${element.groupe}` : quand;
  return (
    <Appui onPress={onPress} accessibilityRole="button" accessibilityLabel={`${element.titre}. ${detail}`} className="min-h-16 flex-row items-center gap-3 rounded-carte bg-cellule px-4 py-3">
      <View className="h-10 w-10 items-center justify-center rounded-pilule bg-fond">
        <Icone de={ICONES[element.genre]} taille={20} couleur={couleurs.accent} />
      </View>
      <View className="flex-1">
        <Text className="font-demi text-base text-lettre" numberOfLines={3}>{element.titre}</Text>
        <Text className="mt-1 font-texte text-sm text-lettre-attenuee">{detail}</Text>
      </View>
    </Appui>
  );
}

function Bouton({ libelle, onPress }) {
  return (
    <Appui onPress={onPress} accessibilityRole="button" accessibilityLabel={libelle} exterieur="self-start" className="min-h-12 justify-center rounded-petit">
      <Text className="font-demi text-base text-accent">{libelle}</Text>
    </Appui>
  );
}

/** `flux` : construireFlux(…) ; `sondages` : ouverts, toutes classes du cours */
export default function PartieFlux({ flux, sondages, onRechargerSondages, tx, langue, onOuvrir, onVoirSupports, onAlertes }) {
  return (
    <View>
      <SondagesOuverts sondages={sondages} onRecharger={onRechargerSondages} />
      <View className="gap-3 px-4 pt-4">
        {flux.map((e) => <Ligne key={e.cle} element={e} tx={tx.flux} langue={langue} onPress={() => onOuvrir(e)} />)}
        {!flux.length && !sondages.length ? (
          <View className="gap-1">
            <Text className="font-texte text-base leading-6 text-lettre">{tx.flux.vide}</Text>
            <Bouton libelle={tx.flux.voirSupports} onPress={onVoirSupports} />
          </View>
        ) : null}
        <View className="gap-1 pt-2">
          <Text className="font-texte text-sm text-lettre-attenuee">{tx.flux.annonces}</Text>
          <Bouton libelle={tx.flux.ouvrirAlertes} onPress={onAlertes} />
        </View>
      </View>
    </View>
  );
}
