// Rôle : cadre des outils du prof (MOB-30), réservé aux enseignants : titre, retour vers Outils, contenu qui défile, action principale en bas.
import { ScrollView } from 'react-native';
import { Redirect, useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import ArrowLeft from 'lucide-react-native/icons/arrow-left';
import { roleDuCompte } from '../../api/donnees';
import Ecran from '../../board/Ecran';
import BoutonEntete from '../../ui/BoutonEntete';

/** `quitter` : le retour de la page Outils elle-même ; sans lui, on revient à Outils */
export default function EcranOutil({ titre, pied, quitter, children }) {
  const router = useRouter();
  const { t } = useTranslation();
  // Un lien direct n'ouvre pas les outils à un étudiant ; le serveur lui refuse aussi les classes
  if (roleDuCompte() !== 'enseignant') return <Redirect href="/" />;
  const retour = quitter ?? (() => (router.canGoBack() ? router.back() : router.replace('/outils')));
  return (
    <Ecran titre={titre} espaces={false} retour={<BoutonEntete icone={ArrowLeft} libelle={t('app.commun.retour')} onPress={retour} />}>
      <ScrollView className="flex-1" contentContainerStyle={{ flexGrow: 1, gap: 16, paddingBottom: 24 }} keyboardShouldPersistTaps="handled">{children}</ScrollView>
      {pied}
    </Ecran>
  );
}
