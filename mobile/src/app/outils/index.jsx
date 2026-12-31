// Rôle : Outils du prof (MOB-30) : une ligne par outil livré.
import { useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import Shuffle from 'lucide-react-native/icons/shuffle';
import Timer from 'lucide-react-native/icons/timer';
import Users from 'lucide-react-native/icons/users';
import EcranOutil from '../../enseignant/outils/EcranOutil';
import { textesOutils } from '../../enseignant/outils/textes';
import { revenirVersApplications } from '../../navigation/applications';
import Groupe from '../../ui/Groupe';
import LigneMenu from '../../ui/LigneMenu';

const OUTILS = [['minuteur', Timer], ['tirage', Shuffle], ['groupes', Users]];

export default function Outils() {
  const router = useRouter();
  const { i18n } = useTranslation();
  const tx = textesOutils(i18n.language);
  return (
    <EcranOutil titre={tx.titre} quitter={() => revenirVersApplications(router)}>
      <Groupe classe="mx-4 mt-2">
        {OUTILS.map(([cle, icone]) => <LigneMenu key={cle} icone={icone} {...tx.outils[cle]} onPress={() => router.push(`/outils/${cle}`)} />)}
      </Groupe>
    </EcranOutil>
  );
}
