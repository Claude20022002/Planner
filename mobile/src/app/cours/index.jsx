// Rôle : « Mes cours » (Études → Mes cours et supports) : une carte par cours, la copie hors ligne, la pastille « Nouveau » (conception mob-ab-c-cours-et-supports, § 4.1).
import { RefreshControl, ScrollView, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import ArrowLeft from 'lucide-react-native/icons/arrow-left';
import Ecran from '../../board/Ecran';
import CarteCours from '../../cours/CarteCours';
import { textesCours } from '../../cours/textes';
import { useListeCours } from '../../cours/useCours';
import EtatsEcran from '../../etudes/EtatsEcran';
import { useTheme } from '../../theme';
import Appui from '../../ui/Appui';
import BoutonEntete from '../../ui/BoutonEntete';
import { couleursRoue } from '../../ui/rafraichir';

export default function MesCours() {
  const router = useRouter();
  const { t, i18n } = useTranslation();
  const { couleurs } = useTheme();
  const tx = textesCours(i18n.language);
  const margeBas = useSafeAreaInsets().bottom;
  const { donnees, nouveaux, etat, recharger, tirer } = useListeCours();
  const cours = donnees?.cours ?? [];
  const vide = Boolean(donnees) && !etat.chargement && cours.length === 0;

  const ouvrir = (c) => router.push({ pathname: '/cours/[classe]', params: { classe: String(c.id_cours), nom: c.nom_cours, ligne: c.code_cours ?? '' } });
  const retour = <BoutonEntete icone={ArrowLeft} libelle={t('app.commun.retour')} onPress={() => (router.canGoBack() ? router.back() : router.replace('/'))} />;

  return (
    <Ecran titre={tx.titre} retour={retour} espaces={false}>
      <ScrollView
        contentContainerStyle={{ paddingBottom: margeBas + 24 }}
        refreshControl={<RefreshControl refreshing={etat.rafraichit} onRefresh={tirer} {...couleursRoue(couleurs)} />}
      >
        <View className="gap-3 px-4 pt-2">
          <EtatsEcran etat={etat} donnees={donnees} tx={tx} langue={i18n.language} onReessayer={recharger} />
          {vide ? (
            <View className="gap-2">
              <Text className="font-texte text-base leading-6 text-lettre">{tx.vide}</Text>
              <Appui onPress={recharger} accessibilityRole="button" accessibilityLabel={tx.actualiser} exterieur="self-start" className="min-h-12 justify-center">
                <Text className="font-demi text-base text-accent">{tx.actualiser}</Text>
              </Appui>
            </View>
          ) : null}
          {cours.map((c) => <CarteCours key={c.id_cours} cours={c} nouveau={nouveaux.has(c.id_cours)} tx={tx} onPress={() => ouvrir(c)} />)}
        </View>
      </ScrollView>
    </Ecran>
  );
}
