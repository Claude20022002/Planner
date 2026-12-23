// Rôle : partie « Flux » d'un cours : sondages ouverts en tête, puis supports, documents et annonces des 30 derniers jours (MOB-22, C4).
import { Text, View } from 'react-native';
import FileText from 'lucide-react-native/icons/file-text';
import Library from 'lucide-react-native/icons/library';
import Link from 'lucide-react-native/icons/link';
import Megaphone from 'lucide-react-native/icons/megaphone';
import { useTranslation } from 'react-i18next';
import { useTheme } from '../theme';
import Appui from '../ui/Appui';
import Icone from '../ui/Icone';
import { dateCourte } from '../etudes/format';
import { signatureDe } from '../annonces/signature';
import SondagesOuverts from './SondagesOuverts';

const ICONES = { support: FileText, lien: Link, document: Library, annonce: Megaphone };

function Ligne({ element, tx, langue, onPress }) {
  const { t } = useTranslation();
  const { couleurs } = useTheme();
  const quand = tx.le.replace('{{genre}}', tx[element.genre]).replace('{{date}}', dateCourte(new Date(element.date).toISOString(), langue));
  const signature = element.genre === 'annonce' ? signatureDe(element.annonce?.auteur, t) : null;
  const detail = [quand, element.groupe, signature?.nom].filter(Boolean).join(', ');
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
export default function PartieFlux({ flux, sondages, onRechargerSondages, tx, langue, onOuvrir, onVoirSupports }) {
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
      </View>
    </View>
  );
}
