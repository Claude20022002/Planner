// Rôle : afficher la section choisie et ses dates d'ouverture, puis proposer les autres sections.
import { useState } from 'react';
import { Text, View } from 'react-native';
import { useTranslation } from 'react-i18next';
import { aujourdhui } from '../../../../shared/dates.js';
import { jour } from '../../quand';
import ActionSupport from './ActionSupport';

export default function DestinationSupport({ section, titre, sections, onChoisir }) {
  const { t, i18n } = useTranslation();
  const [ouverte, setOuverte] = useState(false);
  const date = aujourdhui();
  const note = (cible) => {
    if (cible?.visible === false) return t('app.classes.sectionMasquee');
    if (cible?.visible_du > date) return t('app.classes.sectionProgrammee', { date: jour(cible.visible_du, i18n.language) });
    if (cible?.visible_jusqu_au && cible.visible_jusqu_au < date) return t('app.classes.sectionFermee');
    return '';
  };
  const cible = sections.find((item) => item.id_section === section);
  const libelle = cible?.titre ?? titre ?? t('app.classes.sectionGenerale');
  const afficherChoix = Boolean(onChoisir) && sections.some((item) => item.id_section !== section);

  return (
    <View className="gap-1">
      <Text className="font-texte text-sm text-lettre-attenuee">{t('app.classes.destination')}</Text>
      <Text className="font-demi text-base text-lettre">{libelle}</Text>
      {note(cible) ? <Text className="font-texte text-sm text-lettre">{note(cible)}</Text> : null}
      {afficherChoix ? (
        <ActionSupport
          titre={t(ouverte ? 'app.classes.fermerSections' : 'app.classes.changerSection')}
          accessibilityState={{ expanded: ouverte }}
          onPress={() => setOuverte(!ouverte)}
        />
      ) : null}
      {afficherChoix && ouverte ? sections.filter((item) => item.id_section !== section).map((item) => (
        <ActionSupport
          key={item.id_section}
          titre={[item.titre, note(item)].filter(Boolean).join('. ')}
          onPress={() => { onChoisir(item); setOuverte(false); }}
        />
      )) : null}
    </View>
  );
}
