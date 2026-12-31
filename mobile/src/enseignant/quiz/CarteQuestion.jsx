// Rôle : une question d'un quiz, fermée (MOB-16 lot 6, MOB-23 lot 5, MOB-25 lot B) : son type, l'énoncé, les réponses ; la toucher l'ouvre. « À relire » garde ses actions.
import { Text, View } from 'react-native';
import { useTranslation } from 'react-i18next';
import Pencil from 'lucide-react-native/icons/pencil';
import { useTheme } from '../../theme';
import Appui from '../../ui/Appui';
import Icone from '../../ui/Icone';
import ActionsCarte from './editeur/ActionsCarte';
import { reponsesDe } from './editeur/apercu';
import { iconeDuMedia, iconeDuType } from './editeur/typesQuestion';
import { estModifiable } from './question';

const Action = ({ libelle, onPress }) => (
  <Appui onPress={onPress} accessibilityRole="button" accessibilityLabel={libelle} className="min-h-12 justify-center rounded-petit border border-filet px-3">
    <Text className="font-demi text-sm text-accent">{libelle}</Text>
  </Appui>
);

function Badges({ question: q, t }) {
  if (!q.a_relire && q.origine !== 'ia') return null;
  return (
    <View className="flex-row flex-wrap items-center gap-2">
      {q.a_relire ? <Text className="overflow-hidden rounded-pilule bg-accent px-3 py-1 font-demi text-xs text-sur-accent">{t('app.quizProf.badgeRelire')}</Text> : null}
      {q.origine === 'ia' ? <Text className="font-texte text-xs text-lettre-attenuee">{t('app.quizProf.badgeIa')}</Text> : null}
    </View>
  );
}

/** `iaPossible` : l'IA peut encore proposer une autre question aujourd'hui ; `actions` : celles d'ActionsCarte ; `media` : ce qu'on sait de son image, de son son ou de sa vidéo. */
export default function CarteQuestion({ question: q, media, rang, occupe = false, iaPossible = false, onModifier, onRelue, onRegenerer, actions }) {
  const { t } = useTranslation();
  const { couleurs } = useTheme();
  const modifiable = estModifiable(q);
  const reponses = reponsesDe(q, t);
  const type = t(`app.quizProf.types.${q.type}`);
  const avec = q.id_media ? t(`app.quizProf.media.avec.${media?.type ?? 'media'}`) : null;
  const lu = [t('app.quizProf.questionRang', { n: rang }), q.a_relire ? t('app.quizProf.badgeRelire') : null, q.enonce, avec, type].filter(Boolean).join('. ');
  const regenerable = q.origine === 'ia' && iaPossible;
  const contenu = (
    <>
      <View className="flex-row items-start gap-3">
        <Text className="font-demi text-base text-lettre-attenuee">{`${rang}.`}</Text>
        <View className="flex-1 gap-1">
          <Badges question={q} t={t} />
          <Text className="font-demi text-base leading-6 text-lettre">{q.enonce}</Text>
          <View className="flex-row items-center gap-2">
            <Icone de={iconeDuType(q.type)} taille={16} couleur={couleurs.lettreAttenuee} />
            <Text className="shrink font-texte text-sm text-lettre-attenuee">{type}</Text>
          </View>
          {avec ? (
            <View className="flex-row items-center gap-2">
              <Icone de={iconeDuMedia(media?.type)} taille={16} couleur={couleurs.lettreAttenuee} />
              <Text className="shrink font-texte text-sm text-lettre-attenuee">{avec}</Text>
            </View>
          ) : null}
        </View>
        {modifiable ? <Icone de={Pencil} taille={18} couleur={couleurs.lettreAttenuee} /> : null}
      </View>
      {reponses.length ? (
        <View className="gap-1 ps-6">
          {reponses.map((r) => (
            <Text key={r.id} className={`text-sm leading-5 ${r.bonne ? 'font-demi text-lettre' : 'font-texte text-lettre-attenuee'}`}>{r.bonne ? `✓ ${r.texte}` : r.texte}</Text>
          ))}
        </View>
      ) : null}
    </>
  );
  return (
    <View className="mx-4 mb-3 rounded-carte bg-cellule px-4 pt-4" accessibilityState={{ busy: occupe }} style={{ opacity: occupe ? 0.6 : 1 }}>
      {modifiable ? (
        <Appui onPress={onModifier} accessibilityRole="button" accessibilityLabel={lu} accessibilityHint={t('app.quizProf.modifier')} className="gap-2 pb-2">{contenu}</Appui>
      ) : (
        <View className="gap-2 pb-2">
          {contenu}
          <Text className="ps-6 font-texte text-sm text-lettre-attenuee">{t('app.quizProf.autreType')}</Text>
        </View>
      )}
      {q.a_relire || regenerable ? (
        <View className="flex-row flex-wrap gap-2 pb-3">
          {q.a_relire ? <Action libelle={t('app.quizProf.relue')} onPress={onRelue} /> : null}
          {regenerable ? <Action libelle={t('app.quizProf.regenerer')} onPress={onRegenerer} /> : null}
        </View>
      ) : null}
      <ActionsCarte rang={rang} occupe={occupe} {...actions} />
    </View>
  );
}
