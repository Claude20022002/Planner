// Rôle : un formulaire envoyé à une classe (MOB-23 lot 5, sondage EC-9) : réponses sur l'effectif, part de chaque choix au-dessus du seuil d'anonymat, « Clore ».
import { Text, View } from 'react-native';
import { useTranslation } from 'react-i18next';
import Appui from '../../ui/Appui';
import { compte } from '../quiz/compte';
import { statistiques } from './api';

const jourLisible = (iso, langue) => new Date(`${String(iso).slice(0, 10)}T12:00:00`).toLocaleDateString(langue.startsWith('en') ? 'en-GB' : 'fr-FR', { day: 'numeric', month: 'long' });

export default function CarteSondage({ sondage, occupe = false, onClore }) {
  const { t, i18n } = useTranslation();
  const langue = i18n.language ?? 'fr';
  const st = statistiques(sondage);
  return (
    <View className="mx-4 mb-3 gap-2 rounded-carte bg-cellule p-4" accessibilityState={{ busy: occupe }}>
      <Text className="font-demi text-sm text-lettre-attenuee">
        {st.ouvert ? t('app.formulairesProf.ouvert') : t('app.formulairesProf.clos')}
        {st.ouvert && sondage.ferme_le ? ` · ${t('app.formulairesProf.jusquAu', { date: jourLisible(sondage.ferme_le, langue) })}` : ''}
      </Text>
      <Text className="font-demi text-base text-lettre">{sondage.question}</Text>
      <Text className="font-texte text-sm text-lettre">{compte(t, 'app.formulairesProf.reponses', st.reponses, { effectif: st.effectif })}</Text>
      {st.choix.map((c) => (
        <View key={c.id_choix} className="gap-1" accessible accessibilityLabel={st.visible ? `${c.libelle} : ${c.part ?? 0} %, ${c.voix}` : c.libelle}>
          <View className="flex-row justify-between gap-2">
            <Text className="flex-1 font-texte text-sm text-lettre">{c.libelle}</Text>
            {st.visible ? <Text className="font-demi text-sm text-lettre">{t('app.formulairesProf.voix', { part: `${c.part ?? 0} %`, voix: c.voix })}</Text> : null}
          </View>
          {st.visible ? (
            <View className="h-2 overflow-hidden rounded-pilule bg-fond">
              <View className="h-2 rounded-pilule bg-accent" style={{ width: `${c.part ?? 0}%` }} />
            </View>
          ) : null}
        </View>
      ))}
      {!st.visible ? <Text className="font-texte text-sm text-lettre-attenuee">{t('app.formulairesProf.cache')}</Text> : null}
      {st.ouvert ? (
        <Appui onPress={onClore} disabled={occupe} accessibilityRole="button" accessibilityLabel={`${t('app.formulairesProf.clore')} : ${sondage.question}`} exterieur="self-start" className="min-h-12 items-center justify-center rounded-petit border border-filet px-4">
          <Text className="font-demi text-sm text-lettre">{t('app.formulairesProf.clore')}</Text>
        </Appui>
      ) : null}
    </View>
  );
}
