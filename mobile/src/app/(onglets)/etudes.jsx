// Rôle : onglet Études (avenant 2, § 3) : le suivi de sa scolarité, une fois par semaine ; une ligne par rubrique.
import { ScrollView, View } from 'react-native';
import { useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import BookOpen from 'lucide-react-native/icons/book-open';
import CalendarDays from 'lucide-react-native/icons/calendar-days';
import ClipboardCheck from 'lucide-react-native/icons/clipboard-check';
import UserX from 'lucide-react-native/icons/user-x';
import { RUBRIQUES_ETUDES } from '../../navigation/rubriques';
import Ecran from '../../board/Ecran';
import BoutonCompte from '../../ui/BoutonCompte';
import LigneMenu from '../../ui/LigneMenu';
import { useMargeOnglets } from '../../verre/Verre';

const ICONES = { cours: BookOpen, absences: UserX, examens: ClipboardCheck, calendrier: CalendarDays };

export default function Etudes() {
  const router = useRouter();
  const { t } = useTranslation();
  const margeBas = useMargeOnglets();
  return (
    <Ecran titre={t('app.onglets.etudes')} droite={<BoutonCompte />}>
      <ScrollView contentContainerStyle={{ paddingBottom: margeBas }}>
        <View className="gap-3 px-4 pt-4">
          {RUBRIQUES_ETUDES.map((r) => (
            <LigneMenu key={r.cle} icone={ICONES[r.cle]} titre={t(`app.rubriques.${r.cle}.titre`)} aide={t(`app.rubriques.${r.cle}.aide`)} onPress={() => router.push(r.chemin)} />
          ))}
        </View>
      </ScrollView>
    </Ecran>
  );
}
