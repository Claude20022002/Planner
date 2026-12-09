// Rôle : calendrier de l'année — vacances, fériés, périodes d'examens et semestres.
import { useCallback } from 'react';
import { RefreshControl, ScrollView, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import ArrowLeft from 'lucide-react-native/icons/arrow-left';
import Ecran, { Message } from '../../board/Ecran';
import { chargerCalendrierAnnee } from '../../etudes/calendrierAnnee';
import EtatsEcran from '../../etudes/EtatsEcran';
import { dateCourte } from '../../etudes/format';
import { textesEtudes } from '../../etudes/textes';
import { useEcranEtudes } from '../../etudes/useEcranEtudes';
import { useTheme } from '../../theme';
import Appui from '../../ui/Appui';
import Icone from '../../ui/Icone';

const CLE = 'etudes.calendrier';

/** Le calendrier est gardé tel quel : il ne contient ni séance ni nom de personne */
const garderTout = (cal) => cal;

const plage = (debut, fin, langue) => {
  if (!debut) return '';
  if (!fin || fin === debut) return dateCourte(debut, langue);
  return `${dateCourte(debut, langue)} – ${dateCourte(fin, langue)}`;
};

function Section({ titre, lignes, langue }) {
  if (!lignes?.length) return null;
  return (
    <View className="gap-2">
      <Text className="text-lettre font-demi text-base">{titre}</Text>
      {lignes.map((e) => (
        <View key={e.id || `${e.code}-${e.date_debut}`} className="bg-cellule rounded-petit px-4 py-3">
          <Text className="text-lettre font-demi text-base">{e.titre || e.libelle || e.code}</Text>
          <Text className="text-lettre-attenuee font-texte text-sm mt-0.5">
            {plage(e.date_debut, e.date_fin, langue)}
          </Text>
        </View>
      ))}
    </View>
  );
}

export default function EcranCalendrier() {
  const router = useRouter();
  const { i18n, t } = useTranslation();
  const { couleurs } = useTheme();
  const margeBas = useSafeAreaInsets().bottom;
  const tx = textesEtudes(i18n.language).calendrier;
  const langue = i18n.language;
  const { donnees, etat, recharger } = useEcranEtudes({ cle: CLE, charger: chargerCalendrierAnnee, versCache: garderTout });
  const surTirer = useCallback(() => recharger({ silencieux: true }), [recharger]);

  const retour = (
    <Appui
      onPress={() => (router.canGoBack() ? router.back() : router.replace('/etudes'))}
      accessibilityRole="button"
      accessibilityLabel={t('app.commun.retour')}
      className="w-11 h-11 items-center justify-center"
    >
      <Icone de={ArrowLeft} couleur={couleurs.surCadre} />
    </Appui>
  );

  const vide = Boolean(
    donnees
    && !donnees.evenements?.length
    && !donnees.periodes?.length
    && !etat.chargement
    && !etat.erreur
  );

  return (
    <Ecran titre={tx.titre} droite={retour} espaces={false}>
      <ScrollView
        className="flex-1 bg-fond"
        contentContainerStyle={{ paddingBottom: margeBas + 24, paddingHorizontal: 16, paddingTop: 16, gap: 16 }}
        refreshControl={(
          <RefreshControl refreshing={etat.rafraichit} onRefresh={surTirer} tintColor={couleurs.lettre} colors={[couleurs.cadre]} />
        )}
      >
        <EtatsEcran etat={etat} donnees={donnees} tx={tx} langue={langue} onReessayer={() => recharger()} />
        {donnees && !etat.erreur ? (
          <>
            {donnees.annee?.libelle ? (
              <Text className="text-lettre-attenuee font-texte text-sm">{donnees.annee.libelle}</Text>
            ) : null}
            {vide ? <Message>{tx.vide}</Message> : null}
            <Section titre={tx.semestres} lignes={donnees.periodes} langue={langue} />
            <Section titre={tx.vacances} lignes={donnees.vacances} langue={langue} />
            <Section titre={tx.feries} lignes={donnees.feries} langue={langue} />
            <Section titre={tx.examens} lignes={donnees.periodesExamens} langue={langue} />
            <Section titre={tx.autres} lignes={donnees.autres} langue={langue} />
          </>
        ) : null}
      </ScrollView>
    </Ecran>
  );
}
