// Rôle : liste groupée de « Mes cours », sur le réseau et hors ligne.
import { Fragment } from 'react';
import { RefreshControl, ScrollView, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import ArrowLeft from 'lucide-react-native/icons/arrow-left';
import CarteCours from '../../cours/CarteCours';
import { nomsEnseignants } from '../../cours/ficheCours';
import { textesCours } from '../../cours/textes';
import { dateLongue } from '../../etudes/format';
import { heure } from '../../quand';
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
  const marges = useSafeAreaInsets();
  const { donnees, nouveaux, resumes, etat, recharger, tirer } = useListeCours();
  const cours = donnees?.cours ?? [];
  const vide = Boolean(donnees) && !etat.chargement && cours.length === 0;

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
        <View className="gap-3 px-4 pt-2">
          <EtatsEcran etat={etat} donnees={donnees} tx={tx} langue={i18n.language} onReessayer={recharger} />
          {vide ? (
            <View className="gap-2">
              <Text className="font-texte text-base leading-6 text-lettre">{tx.vide}</Text>
              <Appui onPress={recharger} accessibilityRole="button" accessibilityLabel={tx.actualiser} exterieur="self-start" className="min-h-12 justify-center rounded-petit">
                <Text className="font-demi text-base text-accent">{tx.actualiser}</Text>
              </Appui>
            </View>
          ) : null}
          {cours.length ? (
            <View className="rounded-carte bg-cellule">
              {cours.map((c, index) => (
                <Fragment key={c.id_cours}>
                  {index > 0 ? <View className="mx-4 border-t border-filet" /> : null}
                  <CarteCours
                    cours={c}
                    nouveau={nouveaux.has(c.id_cours)}
                    sousTitre={[
                      nomsEnseignants(c.enseignants).join(', '),
                      c.prochaine_seance ? [dateLongue(c.prochaine_seance.date, i18n.language), heure(c.prochaine_seance.heure_debut, i18n.language), c.prochaine_seance.salle].filter(Boolean).join(', ') : '',
                      resumes?.[c.id_cours] ? tx.resume(resumes[c.id_cours]) : '',
                    ].filter(Boolean).join(' · ')}
                    tx={tx}
                    onPress={() => ouvrir(c)}
                  />
                </Fragment>
              ))}
            </View>
          ) : null}
        </View>
      </ScrollView>
    </View>
  );
}
