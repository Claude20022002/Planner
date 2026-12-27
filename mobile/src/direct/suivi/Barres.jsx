// Rôle : ce que la classe a répondu, une barre par réponse (MOB-25, lot B) ; à la correction, la bonne porte une coche et un texte en gras, pas seulement une couleur.
import { Text, View } from 'react-native';
import { useTranslation } from 'react-i18next';
import CircleCheck from 'lucide-react-native/icons/circle-check';
import { useTheme } from '../../theme';
import { pourcent } from '../../enseignant/quiz/passation';
import Icone from '../../ui/Icone';
import BarreAnimee, { partDe } from './BarreAnimee';

/** `[{ id, texte, nombre, bonne }]`, dans l'ordre de la question. `bonneReponse` absente : le vote est encore ouvert. */
export const lignesDe = (question, repartition, bonneReponse, t) => {
  const textes = question.type === 'vrai_faux'
    ? { true: t('app.direct.vrai'), false: t('app.direct.faux') }
    : Object.fromEntries((question.options ?? []).map((o) => [o.id, o.texte]));
  const bonnes = [bonneReponse ?? []].flat().map(String);
  return (repartition ?? []).map((r) => ({ id: r.id, texte: textes[r.id] ?? '', nombre: r.nombre, bonne: bonnes.includes(String(r.id)) }));
};

/** `total` : ceux qui ont répondu ; une part se lit donc sur les réponses reçues, pas sur la classe. */
export default function Barres({ question, repartition, bonneReponse, total }) {
  const { t, i18n } = useTranslation();
  const { couleurs } = useTheme();
  const corrigee = bonneReponse !== undefined && bonneReponse !== null;
  return (
    <View className="gap-4">
      {lignesDe(question, repartition, bonneReponse, t).map((l) => {
        const part = partDe(l.nombre, total);
        const pour = pourcent(Math.round(part * 100), i18n.language);
        return (
          <View key={l.id} className="gap-1" accessible accessibilityLabel={[l.texte, l.bonne ? t('app.direct.bonneReponse') : null, t('app.pilotage.voix', { count: l.nombre }), pour].filter(Boolean).join(', ')}>
            <View className="flex-row items-center gap-2">
              {l.bonne ? <Icone de={CircleCheck} taille={20} couleur={couleurs.enCours} /> : null}
              <Text className={`flex-1 text-base leading-6 text-lettre ${l.bonne ? 'font-gras' : 'font-texte'}`}>{l.texte}</Text>
              <Text className="font-demi text-base text-lettre" style={{ fontVariant: ['tabular-nums'] }}>{l.nombre}</Text>
              <View className="min-w-12 items-end"><Text className="font-texte text-sm text-lettre-attenuee" style={{ fontVariant: ['tabular-nums'] }}>{pour}</Text></View>
            </View>
            <BarreAnimee part={part} couleur={l.bonne ? couleurs.enCours : corrigee ? couleurs.lettreAttenuee : couleurs.accent} classe="h-4" />
          </View>
        );
      })}
    </View>
  );
}
