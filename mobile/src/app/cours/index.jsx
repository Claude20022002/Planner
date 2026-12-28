// Rôle : « Mes cours » (COU-16) : « À faire », puis les cours par prochaine séance, puis ceux qui n'en ont pas ; sur le réseau et hors ligne.
import { RefreshControl, ScrollView, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import ArrowLeft from 'lucide-react-native/icons/arrow-left';
import ListChecks from 'lucide-react-native/icons/list-checks';
import { classerAFaire } from '../../../../shared/cours/flux.js';
import { aujourdhui } from '../../../../shared/dates.js';
import CarteCours from '../../cours/CarteCours';
import { direEcheance } from '../../cours/devoirsCours';
import { classerParSeance } from '../../cours/donneesCours';
import LigneCours, { Rond } from '../../cours/LigneCours';
import { direAFaire, direNouveaux, textesCours } from '../../cours/textes';
import { useListeCours } from '../../cours/useCours';
import EtatsEcran from '../../etudes/EtatsEcran';
import { useTheme } from '../../theme';
import Appui from '../../ui/Appui';
import BoutonEntete from '../../ui/BoutonEntete';
import Groupe from '../../ui/Groupe';
import { couleursRoue } from '../../ui/rafraichir';

export default function MesCours() {
  const router = useRouter();
  const { t, i18n } = useTranslation();
  const { couleurs } = useTheme();
  const tx = textesCours(i18n.language);
  const marges = useSafeAreaInsets();
  const { donnees, nouveaux, supportsNouveaux, etat, recharger, tirer } = useListeCours();
  const cours = donnees?.cours ?? [];
  const vide = Boolean(donnees) && !etat.chargement && cours.length === 0;

  const { avec, sans } = classerParSeance(cours, aujourdhui());
  // Une seule nouveauté par cours : l'échéance d'abord, puis les supports comptés, sinon « Nouveau » (un sondage)
  const nouveaute = (c) => direEcheance(donnees.aFaire?.devoirs, c.id_cours, tx.aRendre, i18n.language) || direNouveaux(tx, supportsNouveaux?.[c.id_cours] ?? 0) || (nouveaux.has(c.id_cours) ? tx.nouveau : '');

  const ouvrir = (c) => router.push({ pathname: '/cours/[classe]', params: { classe: String(c.id_cours), nom: c.nom_cours, ligne: c.code_cours ?? '' } });
  const retour = <BoutonEntete icone={ArrowLeft} libelle={t('app.commun.retour')} onPress={() => (router.canGoBack() ? router.back() : router.replace('/'))} />;

  return (
    <View className="flex-1 bg-fond" style={{ paddingTop: marges.top + 8 }}>
      <View className="self-start ps-1">{retour}</View>
      <ScrollView
        contentContainerStyle={{ paddingBottom: marges.bottom + 24 }}
        refreshControl={<RefreshControl refreshing={etat.rafraichit} onRefresh={tirer} {...couleursRoue(couleurs)} />}
      >
        <Text className="px-4 pb-3 font-gras text-3xl text-lettre" accessibilityRole="header">{tx.titre}</Text>
        <View className="gap-3 px-4 pb-2">
          <EtatsEcran etat={etat} donnees={donnees} tx={tx} langue={i18n.language} onReessayer={recharger} />
          {vide ? (
            <View className="gap-2">
              <Text className="font-texte text-base leading-6 text-lettre">{tx.vide}</Text>
              <Appui onPress={recharger} accessibilityRole="button" accessibilityLabel={tx.actualiser} exterieur="self-start" className="min-h-12 justify-center rounded-petit">
                <Text className="font-demi text-base text-accent">{tx.actualiser}</Text>
              </Appui>
            </View>
          ) : null}
        </View>
        {cours.length && donnees.aFaire?.actif ? (
          <Groupe classe="mx-4 mb-4">
            <LigneCours tete={<Rond icone={ListChecks} fort />} titre={tx.aFaire.titre} details={[donnees.aFaire.devoirs && direAFaire(tx, classerAFaire(donnees.aFaire.devoirs))]} aide={tx.aFaire.aide} onPress={() => router.push('/cours/a-faire')} />
          </Groupe>
        ) : null}
        <Groupe>
          {avec.map((c) => <CarteCours key={c.id_cours} cours={c} seance={c.prochaine_seance} nouveaute={nouveaute(c)} langue={i18n.language} onPress={() => ouvrir(c)} />)}
        </Groupe>
        {sans.length ? (
          <>
            <Text className="px-4 pb-2 pt-6 font-demi text-lg text-lettre" accessibilityRole="header">{tx.sansSeance}</Text>
            <Groupe>
              {sans.map((c) => <CarteCours key={c.id_cours} cours={c} nouveaute={nouveaute(c)} langue={i18n.language} onPress={() => ouvrir(c)} />)}
            </Groupe>
          </>
        ) : null}
      </ScrollView>
    </View>
  );
}
