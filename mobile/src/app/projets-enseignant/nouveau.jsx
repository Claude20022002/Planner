// Rôle : créer un projet de filière en brouillon (MOB-23, lot 4) ; une fois créé, la fiche du projet remplace le formulaire, avec son reçu.
import { ScrollView } from 'react-native';
import { useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import ArrowLeft from 'lucide-react-native/icons/arrow-left';
import { useAuth } from '../../auth/AuthContext';
import Ecran from '../../board/Ecran';
import BoutonEntete from '../../ui/BoutonEntete';
import FormulaireProjet from '../../enseignant/projets/FormulaireProjet';

export default function NouveauProjet() {
  const { t } = useTranslation();
  const router = useRouter();
  const { utilisateur } = useAuth();
  return (
    <Ecran titre={t('app.projetsEnseignant.creer')} espaces={false} retour={<BoutonEntete icone={ArrowLeft} libelle={t('app.commun.retour')} onPress={() => router.back()} />}>
      <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 32 }} keyboardShouldPersistTaps="handled">
        <FormulaireProjet utilisateur={utilisateur} onCree={(id) => router.replace({ pathname: `/projets-enseignant/${id}`, params: { cree: '1' } })} />
      </ScrollView>
    </Ecran>
  );
}
