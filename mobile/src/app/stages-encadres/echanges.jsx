// Rôle : écran Échanges d'un stage encadré (MOB-23, lot 3) : le fil et le champ, au-dessus du clavier. `sujet` (rapport ou presentation) : la remise d'où vient « Commenter ».
import { KeyboardAvoidingView, Platform, ScrollView } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import ArrowLeft from 'lucide-react-native/icons/arrow-left';
import Ecran from '../../board/Ecran';
import FilStage from '../../enseignant/stages/FilStage';
import BoutonEntete from '../../ui/BoutonEntete';

const SUJETS = ['rapport', 'presentation'];

export default function EchangesStage() {
  const { t } = useTranslation();
  const router = useRouter();
  const { id, sujet } = useLocalSearchParams();
  return (
    <Ecran titre={t('app.stagesEncadres.echanges')} espaces={false} retour={<BoutonEntete icone={ArrowLeft} libelle={t('app.commun.retour')} onPress={() => router.back()} />}>
      <KeyboardAvoidingView className="flex-1" behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={{ paddingBottom: 40, paddingTop: 8 }}>
          <FilStage id={id} sujet={SUJETS.includes(sujet) ? sujet : null} />
        </ScrollView>
      </KeyboardAvoidingView>
    </Ecran>
  );
}
