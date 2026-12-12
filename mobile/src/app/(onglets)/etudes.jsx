// Rôle : onglet Études (avenant 2, § 3) : le suivi de sa scolarité, une fois par semaine ; une ligne par rubrique.
import { useEffect, useState } from 'react';
import { ScrollView } from 'react-native';
import { useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import BookOpen from 'lucide-react-native/icons/book-open';
import CalendarDays from 'lucide-react-native/icons/calendar-days';
import ClipboardCheck from 'lucide-react-native/icons/clipboard-check';
import UserX from 'lucide-react-native/icons/user-x';
import Ecran, { Message } from '../../board/Ecran';
import { textesEtudes } from '../../etudes/textes';
import { sonderAbsences } from '../../etudes/justificatifsC';
import { rubriquesEtudesVisibles } from '../../navigation/rubriques';
import Apparition, { useCascade } from '../../ui/Apparition';
import BoutonCompte from '../../ui/BoutonCompte';
import Groupe from '../../ui/Groupe';
import LigneMenu from '../../ui/LigneMenu';
import { useMargeOnglets } from '../../verre/Verre';

const ICONES = { cours: BookOpen, absences: UserX, examens: ClipboardCheck, calendrier: CalendarDays };
const CASCADE = 'etudes';

export default function Etudes() {
  const router = useRouter();
  const { t, i18n } = useTranslation();
  const margeBas = useMargeOnglets();
  const [absencesVisibles, setAbsencesVisibles] = useState(true);
  const rubriques = rubriquesEtudesVisibles(absencesVisibles);
  const vide = rubriques.length === 0;
  useCascade(CASCADE, !vide);
  useEffect(() => {
    let vivant = true;
    sonderAbsences().then((ouverte) => { if (vivant) setAbsencesVisibles(ouverte); }).catch(() => {});
    return () => { vivant = false; };
  }, []);
  return (
    <Ecran titre={t('app.onglets.etudes')} droite={<BoutonCompte />}>
      <ScrollView contentContainerStyle={{ paddingBottom: margeBas }}>
        {vide ? <Message>{textesEtudes(i18n.language).vide}</Message> : (
          <Groupe classe="mx-4 mt-4">
            {rubriques.map((r, index) => (
              <Apparition key={r.cle} cle={CASCADE} rang={index}>
                <LigneMenu icone={ICONES[r.cle]} titre={t(`app.rubriques.${r.cle}.titre`)} aide={t(`app.rubriques.${r.cle}.aide`)} onPress={() => router.push(r.chemin)} />
              </Apparition>
            ))}
          </Groupe>
        )}
      </ScrollView>
    </Ecran>
  );
}
