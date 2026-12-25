// Rôle : une question d'un quiz sur le téléphone (MOB-16 lot 6, MOB-23 lot 5) : énoncé, réponses, « À relire », et les actions de relecture.
import { Text, View } from 'react-native';
import { useTranslation } from 'react-i18next';
import Appui from '../../ui/Appui';
import { estModifiable } from './question';

const Action = ({ libelle, onPress, discret = false }) => (
  <Appui onPress={onPress} accessibilityRole="button" accessibilityLabel={libelle} className={`min-h-12 justify-center rounded-petit px-3 ${discret ? '' : 'border border-filet'}`}>
    <Text className={`font-demi text-sm ${discret ? 'text-lettre-attenuee' : 'text-accent'}`}>{libelle}</Text>
  </Appui>
);

/** Les réponses lisibles d'une question à choix ou vrai/faux ; les autres types n'en montrent pas. */
const reponsesDe = (q, t) => {
  const d = q.donnees ?? {};
  if (q.type === 'vrai_faux') return [{ id: 'v', texte: d.reponse === false ? t('app.quizProf.faux') : t('app.quizProf.vrai'), bonne: true }];
  if (!Array.isArray(d.options)) return [];
  const bonnes = q.type === 'choix_multiple' ? d.bonnes ?? [] : [d.bonne];
  return d.options.map((o) => ({ id: o.id, texte: o.texte, bonne: bonnes.includes(o.id) }));
};

/** `iaPossible` : l'IA peut encore proposer une autre question aujourd'hui. */
export default function CarteQuestion({ question: q, rang, occupe = false, iaPossible = false, onModifier, onRelue, onSupprimer, onRegenerer }) {
  const { t } = useTranslation();
  const modifiable = estModifiable(q);
  return (
    <View className="mx-4 mb-2 gap-2 rounded-carte bg-cellule p-4" accessibilityState={{ busy: occupe }}>
      <View className="flex-row flex-wrap items-center gap-2">
        <Text className="font-demi text-sm text-lettre-attenuee">{rang}.</Text>
        {q.a_relire ? (
          <View className="rounded-pilule bg-accent px-3 py-1">
            <Text className="font-demi text-xs text-sur-accent">{t('app.quizProf.badgeRelire')}</Text>
          </View>
        ) : null}
        {q.origine === 'ia' ? <Text className="font-texte text-xs text-lettre-attenuee">{t('app.quizProf.badgeIa')}</Text> : null}
      </View>
      <Text className="font-demi text-base text-lettre">{q.enonce}</Text>
      {reponsesDe(q, t).map((r) => (
        <Text key={r.id} className={`font-texte text-sm ${r.bonne ? 'text-lettre' : 'text-lettre-attenuee'}`}>
          {r.bonne ? '✓ ' : '· '}
          {r.texte}
        </Text>
      ))}
      {!modifiable ? <Text className="font-texte text-sm text-lettre-attenuee">{t('app.quizProf.autreType')}</Text> : null}
      <View className="flex-row flex-wrap gap-2">
        {modifiable ? <Action libelle={t('app.quizProf.modifier')} onPress={onModifier} /> : null}
        {q.a_relire ? <Action libelle={t('app.quizProf.relue')} onPress={onRelue} /> : null}
        {q.origine === 'ia' && iaPossible ? <Action libelle={t('app.quizProf.regenerer')} onPress={onRegenerer} /> : null}
        <Action libelle={t('app.quizProf.supprimer')} onPress={onSupprimer} discret />
      </View>
    </View>
  );
}
