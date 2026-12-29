// Rôle : « Référent de l'école » dans Mon stage (MOB-21 B3) : son nom, son e-mail et un bouton Écrire qui ouvre la messagerie. Rien si le serveur n'en envoie pas.
import { useState } from 'react';
import { Linking, Text, View } from 'react-native';
import { useTranslation } from 'react-i18next';
import Appui from '../ui/Appui';
import { adresseEcrireReferent, referentDe } from './convention';

/** Un référent sans adresse sûre garde son nom, sans bouton. `ecrire` faux : l'étudiant lui écrit dans Échanges, l'adresse reste lisible (décision du chef, 28 déc.). */
export default function ReferentEcole({ convention, ecrire: parCourriel = true }) {
  const { t } = useTranslation();
  const [sansMessagerie, setSansMessagerie] = useState(false);
  const referent = referentDe(convention);
  if (!referent) return null;
  const adresse = adresseEcrireReferent(referent, t('app.convention.referentObjet', { entreprise: convention.entreprise ?? '' }));

  const ecrire = () => {
    setSansMessagerie(false);
    Linking.openURL(adresse).catch(() => setSansMessagerie(true));
  };

  return (
    <View className="gap-3 rounded-petit bg-cellule p-4">
      <Text className="font-demi text-base text-lettre" accessibilityRole="header">{t('app.convention.referent')}</Text>
      <View className="gap-1">
        <Text className="font-texte text-base leading-6 text-lettre" selectable>{referent.nom}</Text>
        {referent.email ? <Text className="font-texte text-sm text-lettre-attenuee" selectable>{referent.email}</Text> : null}
      </View>
      {adresse && parCourriel ? (
        <Appui
          onPress={ecrire}
          accessibilityRole="button"
          accessibilityLabel={t('app.convention.referentEcrireA', { nom: referent.nom })}
          className="min-h-12 min-w-12 items-center justify-center rounded-petit bg-accent px-4"
        >
          <Text className="font-demi text-base text-sur-accent">{t('app.convention.referentEcrire')}</Text>
        </Appui>
      ) : null}
      {sansMessagerie ? (
        <Text className="font-texte text-sm leading-5 text-lettre" accessibilityRole="alert">
          {t('app.convention.referentSansMessagerie', { email: referent.email })}
        </Text>
      ) : null}
    </View>
  );
}
