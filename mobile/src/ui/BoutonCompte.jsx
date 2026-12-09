// Rôle : bouton du compte dans l'en-tête de chaque onglet (avenant 2, § 3 : le compte n'est pas une tâche, il quitte la barre du bas).
import { useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import UserRound from 'lucide-react-native/icons/user-round';
import { CIBLE_TACTILE, useTheme } from '../theme';
import Appui from './Appui';
import Icone from './Icone';

export default function BoutonCompte() {
  const router = useRouter();
  const { t } = useTranslation();
  const { couleurs } = useTheme();
  return (
    <Appui
      onPress={() => router.push('/compte')}
      accessibilityRole="button"
      accessibilityLabel={t('app.onglets.compte')}
      style={{ width: CIBLE_TACTILE, height: CIBLE_TACTILE }}
      className="items-center justify-center"
    >
      <Icone de={UserRound} couleur={couleurs.surCadre} />
    </Appui>
  );
}
