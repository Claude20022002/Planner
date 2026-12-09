// Rôle : onglet Ressources (avenant 2, § 3) : stages, retours d'expérience, idées de projets, bibliothèque ; une fois par mois.
import { ScrollView, View } from 'react-native';
import { useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import Briefcase from 'lucide-react-native/icons/briefcase';
import Library from 'lucide-react-native/icons/library';
import MessageSquareQuote from 'lucide-react-native/icons/message-square-quote';
import { RUBRIQUES_RESSOURCES } from '../../navigation/rubriques';
import Ecran, { Message } from '../../board/Ecran';
import { textesRessources } from '../../ressources/textes';
import Apparition, { useCascade } from '../../ui/Apparition';
import BoutonCompte from '../../ui/BoutonCompte';
import LigneMenu from '../../ui/LigneMenu';
import { useMargeOnglets } from '../../verre/Verre';

const ICONES = { stages: Briefcase, partager: MessageSquareQuote, bibliotheque: Library };
const CASCADE = 'ressources';

export default function Ressources() {
  const router = useRouter();
  const { t, i18n } = useTranslation();
  const margeBas = useMargeOnglets();
  const vide = RUBRIQUES_RESSOURCES.length === 0;
  useCascade(CASCADE, !vide);
  return (
    <Ecran titre={t('app.onglets.ressources')} droite={<BoutonCompte />}>
      <ScrollView contentContainerStyle={{ paddingBottom: margeBas }}>
        {vide ? <Message>{textesRessources(i18n.language).vide}</Message> : (
          <View className="gap-3 px-4 pt-4">
            {RUBRIQUES_RESSOURCES.map((r, index) => (
              <Apparition key={r.cle} cle={CASCADE} rang={index}>
                <LigneMenu icone={ICONES[r.cle]} titre={t(`app.rubriques.${r.cle}.titre`)} aide={t(`app.rubriques.${r.cle}.aide`)} onPress={() => router.push(r.chemin)} />
              </Apparition>
            ))}
          </View>
        )}
      </ScrollView>
    </Ecran>
  );
}
