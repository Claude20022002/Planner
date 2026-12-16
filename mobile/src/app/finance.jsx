// Rôle : tuile Finance. Les frais ne sont pas encore servis : l'écran dit ce qui viendra, sans rien demander au serveur.
import { Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import ArrowLeft from 'lucide-react-native/icons/arrow-left';
import Wallet from 'lucide-react-native/icons/wallet';
import Ecran from '../board/Ecran';
import { revenirVersApplications } from '../navigation/applications';
import { useTheme } from '../theme';
import BoutonEntete from '../ui/BoutonEntete';
import Icone from '../ui/Icone';

const LIGNES = ['frais', 'paiements', 'rappel'];

export default function Finance() {
  const router = useRouter();
  const { t } = useTranslation();
  const { couleurs } = useTheme();

  return (
    <Ecran
      titre={t('app.rubriques.finance.titre')}
      espaces={false}
      retour={<BoutonEntete icone={ArrowLeft} libelle={t('app.commun.retour')} onPress={() => revenirVersApplications(router)} />}
    >
      <View className="items-center gap-4 px-4 pt-6">
        <Icone de={Wallet} taille={32} couleur={couleurs.lettre} />
        <Text className="text-center font-demi text-base text-lettre">{t('app.finance.bientot')}</Text>
        <View className="w-full gap-3">
          {LIGNES.map((cle) => (
            <Text key={cle} className="font-texte text-base leading-6 text-lettre">{t(`app.finance.lignes.${cle}`)}</Text>
          ))}
        </View>
      </View>
    </Ecran>
  );
}
