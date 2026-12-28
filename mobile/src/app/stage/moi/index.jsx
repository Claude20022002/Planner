// Rôle : les conventions de l'étudiant. Vide, hors connexion, ou une carte par convention.
import { useCallback, useState } from 'react';
import { ScrollView, Text, View } from 'react-native';
import { useFocusEffect, useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import ArrowLeft from 'lucide-react-native/icons/arrow-left';
import Briefcase from 'lucide-react-native/icons/briefcase';
import Ecran, { Message } from '../../../board/Ecran';
import { chargerConventions } from '../../../api/donnees';
import { cleEchecConvention, textePeriode } from '../../../stage/convention';
import { useTheme } from '../../../theme';
import Appui from '../../../ui/Appui';
import BoutonEntete from '../../../ui/BoutonEntete';
import EnvoiReussi from '../../../ui/EnvoiReussi';
import Icone from '../../../ui/Icone';
import { useMessageLaisse } from '../../../ui/messageLaisse';
import { SqueletteListe } from '../../../ui/Squelette';

export default function MesConventions() {
  const { t, i18n } = useTranslation();
  const router = useRouter();
  const { couleurs } = useTheme();
  const margeBas = useSafeAreaInsets().bottom;
  const message = useMessageLaisse('monStage');
  const [liste, setListe] = useState(undefined);
  const [cle, setCle] = useState(null);

  const charger = useCallback(() => {
    setCle(null);
    chargerConventions()
      .then((conventions) => {
        setListe(conventions);
        setCle(null);
      })
      .catch((erreur) => {
        setListe([]);
        setCle(cleEchecConvention(erreur));
      });
  }, []);

  useFocusEffect(useCallback(() => {
    charger();
  }, [charger]));

  return (
    <Ecran titre={t('app.convention.titre')} espaces={false} retour={<BoutonEntete icone={ArrowLeft} libelle={t('app.commun.retour')} onPress={() => router.back()} />}>
      <ScrollView contentContainerStyle={{ paddingBottom: margeBas + 24 }}>
        <EnvoiReussi classe="px-4 pt-4">{message}</EnvoiReussi>
        <Appui onPress={() => router.push('/stage/moi/saisie')} accessibilityRole="button" className="mx-4 my-4 min-h-12 items-center justify-center rounded-petit bg-accent px-4">
          <Text className="font-demi text-base text-sur-accent">{t('app.convention.declarer')}</Text>
        </Appui>
        {liste === undefined ? <View className="px-4 pt-4"><SqueletteListe nombre={3} libelle={t('app.commun.chargement')} /></View> : null}
        {cle ? <Message>{t(`app.convention.${cle}`)}</Message> : null}
        {liste && !liste.length && !cle ? <Message>{t('app.convention.vide')}</Message> : null}
        {(liste ?? []).map((convention) => (
          <Appui
            key={convention.id}
            onPress={() => router.push({ pathname: '/stage/moi/[id]', params: { id: String(convention.id) } })}
            accessibilityRole="button"
            className="mx-4 mb-3 flex-row items-start gap-3 rounded-petit bg-cellule p-4"
          >
            <Icone de={Briefcase} taille={20} couleur={couleurs.accent} />
            <View className="flex-1 gap-1">
              <Text className="font-demi text-base leading-6 text-lettre">{convention.entreprise}</Text>
              <Text className="font-texte text-sm text-lettre-attenuee">{textePeriode(convention.date_debut, convention.date_fin, i18n.language)}</Text>
              <Text className="font-texte text-sm text-lettre">{t(`app.convention.statuts.${convention.statut}`, { defaultValue: convention.statut })}</Text>
            </View>
          </Appui>
        ))}
      </ScrollView>
    </Ecran>
  );
}
