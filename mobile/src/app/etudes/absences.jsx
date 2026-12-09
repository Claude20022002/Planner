// Rôle : absences de l'étudiant (Q30) — taux, par cours et par mois ; borné par la limite de 100 présences.
import { useCallback } from 'react';
import { RefreshControl, ScrollView, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import ArrowLeft from 'lucide-react-native/icons/arrow-left';
import Ecran, { Message } from '../../board/Ecran';
import { chargerAbsences, lendemainIso, resumeAffichable } from '../../etudes/absences';
import EtatsEcran from '../../etudes/EtatsEcran';
import { dateCourte, moisLibelle } from '../../etudes/format';
import { remplir, textesEtudes } from '../../etudes/textes';
import { useEcranEtudes } from '../../etudes/useEcranEtudes';
import { useTheme } from '../../theme';
import Appui from '../../ui/Appui';
import Icone from '../../ui/Icone';

const CLE = 'etudes.absences';

export default function EcranAbsences() {
  const router = useRouter();
  const { i18n, t } = useTranslation();
  const { couleurs } = useTheme();
  const margeBas = useSafeAreaInsets().bottom;
  const tx = textesEtudes(i18n.language).absences;
  const langue = i18n.language;
  const { donnees, etat, recharger } = useEcranEtudes({ cle: CLE, charger: chargerAbsences, versCache: resumeAffichable });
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

  const vide = Boolean(donnees && donnees.totalAbsences === 0 && !etat.chargement && !etat.erreur);
  const taux = donnees?.taux == null ? null : `${Math.round(donnees.taux * 100)} %`;

  return (
    <Ecran titre={tx.titre} droite={retour} espaces={false}>
      <ScrollView
        className="flex-1 bg-fond"
        contentContainerStyle={{ paddingBottom: margeBas + 24, paddingHorizontal: 16, paddingTop: 16, gap: 12 }}
        refreshControl={(
          <RefreshControl refreshing={etat.rafraichit} onRefresh={surTirer} tintColor={couleurs.lettre} colors={[couleurs.cadre]} />
        )}
      >
        <EtatsEcran etat={etat} donnees={donnees} tx={tx} langue={langue} onReessayer={() => recharger()} />
        {donnees && !etat.erreur ? (
          <>
            {donnees.depuis ? (
              <Text className="text-lettre-attenuee font-texte text-sm">
                {remplir(tx.depuis, { date: dateCourte(lendemainIso(donnees.depuis), langue) })}
              </Text>
            ) : null}

            {taux != null ? (
              <View className="bg-cellule rounded-petit px-4 py-3">
                <Text className="text-lettre-attenuee font-texte text-sm">{tx.taux}</Text>
                <Text className="text-lettre font-gras text-2xl mt-1">{taux}</Text>
              </View>
            ) : null}

            {vide ? <Message>{tx.vide}</Message> : null}

            {!vide && donnees.parCours?.length ? (
              <View className="gap-2">
                <Text className="text-lettre font-demi text-base">{tx.parCours}</Text>
                {donnees.parCours.map((c) => (
                  <View key={c.code || c.nom} className="bg-cellule rounded-petit px-4 py-3 flex-row items-center justify-between">
                    <View className="flex-1 pr-3">
                      <Text className="text-lettre font-demi text-base">{c.nom || c.code}</Text>
                      {c.code ? <Text className="text-lettre-attenuee font-texte text-sm mt-0.5">{c.code}</Text> : null}
                    </View>
                    <Text className="text-annule font-gras text-lg">{c.nombre}</Text>
                  </View>
                ))}
              </View>
            ) : null}

            {!vide && donnees.parMois?.length ? (
              <View className="gap-2 mt-2">
                <Text className="text-lettre font-demi text-base">{tx.parMois}</Text>
                {donnees.parMois.map((m) => (
                  <View key={m.mois} className="bg-cellule rounded-petit px-4 py-3 flex-row items-center justify-between">
                    <Text className="text-lettre font-texte text-base">{moisLibelle(m.mois, langue) ?? tx.moisInconnu}</Text>
                    <Text className="text-lettre font-demi text-base">{m.nombre}</Text>
                  </View>
                ))}
              </View>
            ) : null}
          </>
        ) : null}
      </ScrollView>
    </Ecran>
  );
}
