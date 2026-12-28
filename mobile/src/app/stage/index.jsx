// Rôle : un seul Stage. Quatre lignes, quatre écrans déjà là. Aucun raccourci à côté.
import { ScrollView } from 'react-native';
import { useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import ArrowLeft from 'lucide-react-native/icons/arrow-left';
import Briefcase from 'lucide-react-native/icons/briefcase';
import MessageSquareQuote from 'lucide-react-native/icons/message-square-quote';
import UserRound from 'lucide-react-native/icons/user-round';
import Users from 'lucide-react-native/icons/users';
import Ecran, { Message } from '../../board/Ecran';
import BoutonEntete from '../../ui/BoutonEntete';
import Groupe from '../../ui/Groupe';
import LigneMenu from '../../ui/LigneMenu';
import EnvoiReussi from '../../ui/EnvoiReussi';
import { useMessageLaisse } from '../../ui/messageLaisse';

const LIGNES = [
  { cle: 'offres', chemin: '/stage/offres', icone: Briefcase },
  { cle: 'moi', chemin: '/stage/moi', icone: UserRound },
  { cle: 'partager', chemin: '/stage/partager', icone: MessageSquareQuote },
  { cle: 'anciens', chemin: '/stage/anciens', icone: Users },
];

export default function Stage() {
  const router = useRouter();
  const { t } = useTranslation();
  const margeBas = useSafeAreaInsets().bottom + 16;
  const message = useMessageLaisse('stage');
  return (
    <Ecran titre={t('app.rubriques.stage.titre')} espaces={false} retour={<BoutonEntete icone={ArrowLeft} libelle={t('app.commun.retour')} onPress={() => router.back()} />}>
      <ScrollView contentContainerStyle={{ paddingBottom: margeBas }}>
        <EnvoiReussi classe="p-4">{message}</EnvoiReussi>
        <Groupe classe="mx-4 mt-4">
          {LIGNES.map((ligne) => (
            <LigneMenu
              key={ligne.cle}
              icone={ligne.icone}
              titre={t(`app.entreesStage.${ligne.cle}.titre`)}
              aide={t(`app.entreesStage.${ligne.cle}.aide`)}
              onPress={() => router.push(ligne.chemin)}
            />
          ))}
        </Groupe>
      </ScrollView>
    </Ecran>
  );
}
