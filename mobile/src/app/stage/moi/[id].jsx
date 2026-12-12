// Rôle : une convention. Brouillon : modifier, déposer, supprimer. Signée : taux, jalons et demi-journées, en lecture.
import { useCallback, useState } from 'react';
import { Alert, ScrollView, Text, View } from 'react-native';
import { useFocusEffect, useLocalSearchParams, useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import ArrowLeft from 'lucide-react-native/icons/arrow-left';
import Ecran, { Message } from '../../../board/Ecran';
import { chargerConvention, chargerSuiviStage, deposerConvention, supprimerConvention } from '../../../api/donnees';
import { actionsConvention, cleEchecConvention, textePeriode } from '../../../stage/convention';
import Appui from '../../../ui/Appui';
import ErreurAnnoncee from '../../../ui/ErreurAnnoncee';
import BoutonEntete from '../../../ui/BoutonEntete';
import { Squelette } from '../../../ui/Squelette';
import { jour } from '../../../quand';

function Ligne({ libelle, valeur }) {
  if (!valeur) return null;
  return (
    <View className="gap-0.5">
      <Text className="font-texte text-sm text-lettre-attenuee">{libelle}</Text>
      <Text className="font-texte text-base leading-6 text-lettre">{valeur}</Text>
    </View>
  );
}

export default function Convention() {
  const { t, i18n } = useTranslation();
  const router = useRouter();
  const margeBas = useSafeAreaInsets().bottom;
  const { id } = useLocalSearchParams();
  const [convention, setConvention] = useState(undefined);
  const [suivi, setSuivi] = useState(null);
  const [cle, setCle] = useState(null);
  const [action, setAction] = useState('');

  const charger = useCallback(() => {
    setCle(null);
    chargerConvention(id)
      .then(async (lue) => {
        setConvention(lue);
        if (lue?.statut === 'signee') {
          const lu = await chargerSuiviStage(id).catch(() => null);
          setSuivi(lu ? { taux: lu.taux, jalons: lu.jalons, presences: lu.presences } : null);
        } else setSuivi(null);
      })
      .catch((erreur) => {
        setConvention(null);
        setCle(cleEchecConvention(erreur));
      });
  }, [id]);

  useFocusEffect(useCallback(() => {
    charger();
  }, [charger]));

  const actions = actionsConvention(convention?.statut);
  const occupe = Boolean(action);

  const deposer = () => {
    Alert.alert(t('app.convention.confirmerDepot'), t('app.convention.confirmerDepotMessage'), [
      { text: t('app.commun.annuler'), style: 'cancel' },
      {
        text: t('app.convention.deposer'),
        onPress: async () => {
          setAction('depot');
          try {
            setConvention(await deposerConvention(id));
            setAction('');
          } catch (erreur) {
            setAction('');
            setCle(cleEchecConvention(erreur, 'actionErreur'));
          }
        },
      },
    ]);
  };

  const supprimer = () => {
    Alert.alert(t('app.convention.confirmerSuppression'), t('app.convention.confirmerSuppressionMessage'), [
      { text: t('app.commun.annuler'), style: 'cancel' },
      {
        text: t('app.convention.supprimer'),
        style: 'destructive',
        onPress: async () => {
          setAction('suppression');
          try {
            await supprimerConvention(id);
            router.back();
          } catch (erreur) {
            setAction('');
            setCle(cleEchecConvention(erreur, 'actionErreur'));
          }
        },
      },
    ]);
  };

  const tuteur = convention?.tuteur;
  const taux = suivi?.taux;

  return (
    <Ecran titre={convention?.entreprise || t('app.convention.titre')} espaces={false} retour={<BoutonEntete icone={ArrowLeft} libelle={t('app.commun.retour')} onPress={() => router.back()} />}>
      <ScrollView contentContainerStyle={{ paddingBottom: margeBas + 24 }}>
        {convention === undefined ? <View className="px-4 pt-4"><Squelette className="h-40 w-full" /></View> : null}
        {convention === null ? <Message>{t(`app.convention.${cle || 'erreur'}`)}</Message> : null}
        {convention ? (
          <View className="gap-4 px-4 pt-4">
            <View className="gap-2 rounded-petit bg-cellule p-4">
              <Text className="font-demi text-base leading-6 text-lettre">{t(`app.convention.statuts.${convention.statut}`, { defaultValue: convention.statut })}</Text>
              {convention.motif_refus ? <Text className="font-texte text-base leading-6 text-lettre-attenuee">{convention.motif_refus}</Text> : null}
            </View>
            <View className="gap-3 rounded-petit bg-cellule p-4">
              <Ligne libelle={t('app.convention.entreprise')} valeur={convention.entreprise} />
              <Ligne libelle={t('app.convention.ville')} valeur={convention.ville} />
              <Ligne libelle={t('app.convention.poste')} valeur={convention.poste} />
              <Ligne libelle={t('app.convention.missions')} valeur={convention.missions} />
              <Ligne libelle={t('app.convention.dates')} valeur={textePeriode(convention.date_debut, convention.date_fin, i18n.language)} />
            </View>
            {tuteur ? (
              <View className="gap-3 rounded-petit bg-cellule p-4">
                <Text className="font-demi text-base text-lettre" accessibilityRole="header">{t('app.convention.tuteur')}</Text>
                <Ligne libelle={t('app.convention.nom')} valeur={tuteur.nom} />
                <Ligne libelle={t('app.convention.fonction')} valeur={tuteur.fonction} />
                <Ligne libelle={t('app.convention.courriel')} valeur={tuteur.email} />
                <Ligne libelle={t('app.convention.telephone')} valeur={tuteur.telephone} />
              </View>
            ) : null}
            {suivi ? (
              <View className="gap-3 rounded-petit bg-cellule p-4">
                <Text className="font-demi text-base text-lettre" accessibilityRole="header">{t('app.convention.suivi')}</Text>
                <Text className="font-texte text-base leading-6 text-lettre">
                  {taux?.taux == null ? t('app.convention.tauxVide') : t('app.convention.taux', { taux: taux.taux })}
                </Text>
                {(suivi.jalons ?? []).map((jalon) => (
                  <Text key={jalon.type} className="font-texte text-base leading-6 text-lettre">
                    {t(`app.convention.jalons.${jalon.type}`, { defaultValue: jalon.type })}
                    {jalon.prevu_le ? `, ${t('app.convention.prevu', { date: jour(jalon.prevu_le, i18n.language) })}` : ''}
                    {jalon.fait_le ? `, ${t('app.convention.fait', { date: jour(jalon.fait_le, i18n.language) })}` : ''}
                    {jalon.en_retard ? `, ${t('app.convention.enRetard')}` : ''}
                  </Text>
                ))}
                {(suivi.presences ?? []).map((presence) => (
                  <Text key={presence.id} className="font-texte text-base leading-6 text-lettre">
                    {[jour(presence.date, i18n.language), t(`app.convention.demi.${presence.demi_journee}`, { defaultValue: presence.demi_journee }), t(`app.convention.presences.${presence.statut}`, { defaultValue: presence.statut }), presence.motif].filter(Boolean).join(', ')}
                  </Text>
                ))}
              </View>
            ) : null}
            {cle && convention ? <ErreurAnnoncee>{t(`app.convention.${cle}`)}</ErreurAnnoncee> : null}
            {actions.modifier ? (
              <Appui onPress={() => router.push({ pathname: '/stage/moi/saisie', params: { id: String(id) } })} disabled={occupe} accessibilityRole="button" className="min-h-12 items-center justify-center">
                <Text className="font-demi text-base text-accent">{t('app.convention.modifier')}</Text>
              </Appui>
            ) : null}
            {actions.deposer ? (
              <Appui onPress={deposer} disabled={occupe} accessibilityRole="button" accessibilityState={{ busy: action === 'depot' }} className="min-h-12 items-center justify-center rounded-pilule bg-accent px-5">
                {action === 'depot' ? <Squelette className="h-4 w-24" /> : <Text className="font-demi text-base text-sur-accent">{t('app.convention.deposer')}</Text>}
              </Appui>
            ) : null}
            {actions.supprimer ? (
              <Appui onPress={supprimer} disabled={occupe} accessibilityRole="button" accessibilityState={{ busy: action === 'suppression' }} className="min-h-12 items-center justify-center">
                <Text className="font-demi text-base text-annule">{t('app.convention.supprimer')}</Text>
              </Appui>
            ) : null}
          </View>
        ) : null}
      </ScrollView>
    </Ecran>
  );
}
