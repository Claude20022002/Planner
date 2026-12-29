// Rôle : « Déclaration » de Mon stage : ce que l'étudiant a déclaré, son tuteur, son référent, et les actions du brouillon (modifier, déposer, supprimer).
import { useState } from 'react';
import { Alert, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { deposerConvention, supprimerConvention } from '../api/donnees';
import Appui from '../ui/Appui';
import ErreurAnnoncee from '../ui/ErreurAnnoncee';
import { Squelette } from '../ui/Squelette';
import ReferentEcole from './ReferentEcole';
import { actionsConvention, cleEchecConvention, textePeriode } from './convention';

function Ligne({ libelle, valeur }) {
  if (!valeur) return null;
  return (
    <View className="gap-1">
      <Text className="font-texte text-sm text-lettre-attenuee">{libelle}</Text>
      <Text className="font-texte text-base leading-6 text-lettre">{valeur}</Text>
    </View>
  );
}

/** `ecrireReferent` : garder le bouton d'e-mail du référent. `onConvention` reçoit la convention déposée ; `onSupprimee` est appelé quand elle n'existe plus. */
export default function DeclarationStage({ id, convention, ecrireReferent = true, onConvention, onSupprimee }) {
  const { t, i18n } = useTranslation();
  const router = useRouter();
  const [cle, setCle] = useState(null);
  const [action, setAction] = useState('');
  const actions = actionsConvention(convention.statut);
  const occupe = Boolean(action);

  const agir = (nom, faire) => async () => {
    setCle(null);
    setAction(nom);
    try {
      await faire();
      setAction('');
    } catch (erreur) {
      setAction('');
      setCle(cleEchecConvention(erreur, 'actionErreur'));
    }
  };

  const deposer = () => Alert.alert(t('app.convention.confirmerDepot'), t('app.convention.confirmerDepotMessage'), [
    { text: t('app.commun.annuler'), style: 'cancel' },
    { text: t('app.convention.deposer'), onPress: agir('depot', async () => onConvention(await deposerConvention(id))) },
  ]);

  const supprimer = () => Alert.alert(t('app.convention.confirmerSuppression'), t('app.convention.confirmerSuppressionMessage'), [
    { text: t('app.commun.annuler'), style: 'cancel' },
    {
      text: t('app.convention.supprimer'),
      style: 'destructive',
      onPress: agir('suppression', async () => {
        await supprimerConvention(id);
        onSupprimee();
      }),
    },
  ]);

  const tuteur = convention.tuteur;
  return (
    <View className="gap-4">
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
      <ReferentEcole convention={convention} ecrire={ecrireReferent} />
      {cle ? <ErreurAnnoncee>{t(`app.convention.${cle}`)}</ErreurAnnoncee> : null}
      {actions.modifier ? (
        <Appui onPress={() => router.push({ pathname: '/stage/moi/saisie', params: { id: String(id) } })} disabled={occupe} accessibilityRole="button" className="min-h-12 items-center justify-center">
          <Text className="font-demi text-base text-accent">{t('app.convention.modifier')}</Text>
        </Appui>
      ) : null}
      {actions.deposer ? (
        <Appui onPress={deposer} disabled={occupe} accessibilityRole="button" accessibilityState={{ busy: action === 'depot' }} className="min-h-12 items-center justify-center rounded-petit bg-accent px-4">
          {action === 'depot' ? <Squelette className="h-4 w-24" /> : <Text className="font-demi text-base text-sur-accent">{t('app.convention.deposer')}</Text>}
        </Appui>
      ) : null}
      {actions.supprimer ? (
        <Appui onPress={supprimer} disabled={occupe} accessibilityRole="button" accessibilityState={{ busy: action === 'suppression' }} className="min-h-12 items-center justify-center">
          <Text className="font-demi text-base text-annule">{t('app.convention.supprimer')}</Text>
        </Appui>
      ) : null}
    </View>
  );
}
