// Rôle : réponse à une question du quiz en direct (six types), avec la correction quand elle arrive.
import { Text, TextInput, View } from 'react-native';
import { useTranslation } from 'react-i18next';
import ArrowDown from 'lucide-react-native/icons/arrow-down';
import ArrowUp from 'lucide-react-native/icons/arrow-up';
import CircleCheck from 'lucide-react-native/icons/circle-check';
import { basculer, deplacer, estBonChoix } from './direct';
import { useTheme } from '../theme';
import Appui from '../ui/Appui';
import Icone from '../ui/Icone';
import { SAISIE } from '../ui/saisie';

const CHOIX = 'min-h-14 flex-row items-center gap-2 rounded-petit border-2 bg-cellule px-4 py-2';

export default function ReponseDirect({ question, valeur, onChange, desactive = false, bonneReponse }) {
  const { couleurs } = useTheme();
  const { t } = useTranslation();
  const corrigee = bonneReponse !== undefined && bonneReponse !== null;

  const choix = (id, libelle, choisi) => {
    const bon = corrigee && estBonChoix(bonneReponse, id);
    const rate = corrigee && choisi && !bon;
    const bord = bon ? 'border-en-cours' : rate ? 'border-reporte' : choisi ? 'border-accent' : 'border-filet';
    return (
      <Appui
        key={String(id)}
        onPress={() => onChange(question.type === 'choix_multiple' ? basculer(valeur, id) : id)}
        disabled={desactive}
        accessibilityRole={question.type === 'choix_multiple' ? 'checkbox' : 'radio'}
        accessibilityState={{ checked: choisi, disabled: desactive }}
        accessibilityLabel={bon ? `${libelle}. ${t('app.direct.bonneReponse')}` : libelle}
        className={`${CHOIX} ${bord}`}
      >
        <Text className={`shrink text-base leading-6 text-lettre ${choisi ? 'font-demi' : 'font-texte'}`}>{libelle}</Text>
        {bon ? <Icone de={CircleCheck} taille={22} couleur={couleurs.enCours} /> : null}
      </Appui>
    );
  };

  switch (question.type) {
    case 'choix_unique':
      return <View className="gap-2">{question.options.map((o) => choix(o.id, o.texte, valeur === o.id))}</View>;
    case 'choix_multiple':
      return (
        <View className="gap-2">
          {question.nombre_attendu ? <Text className="font-texte text-sm leading-5 text-lettre-attenuee">{t('app.direct.nombreAttendu', { count: question.nombre_attendu })}</Text> : null}
          {question.options.map((o) => choix(o.id, o.texte, Array.isArray(valeur) && valeur.includes(o.id)))}
        </View>
      );
    case 'vrai_faux':
      return (
        <View className="flex-row items-center gap-2">
          <View className="flex-1">{choix(true, t('app.direct.vrai'), valeur === true)}</View>
          <View className="flex-1">{choix(false, t('app.direct.faux'), valeur === false)}</View>
        </View>
      );
    case 'numerique':
    case 'reponse_courte': {
      const numerique = question.type === 'numerique';
      const attendue = !corrigee ? null : numerique ? [bonneReponse.valeur, bonneReponse.unite].filter((v) => v !== null && v !== undefined).join(' ') : bonneReponse[0];
      return (
        <View className="gap-2">
          <View className="flex-row items-center gap-2">
            <TextInput
              value={valeur ?? ''}
              onChangeText={onChange}
              editable={!desactive}
              keyboardType={numerique ? 'decimal-pad' : 'default'}
              autoCorrect={false}
              maxLength={200}
              placeholder={t(numerique ? 'app.direct.nombre' : 'app.direct.reponse')}
              placeholderTextColor={couleurs.lettreAttenuee}
              className="min-h-12 flex-1 rounded-commande border border-filet px-3 font-texte text-lettre"
              style={SAISIE}
              accessibilityLabel={t(numerique ? 'app.direct.nombre' : 'app.direct.reponse')}
            />
            {numerique && question.unite ? <Text className="font-texte text-base text-lettre">{question.unite}</Text> : null}
          </View>
          {attendue !== null ? <Text className="font-texte text-sm leading-5 text-lettre-attenuee">{t('app.direct.attendue', { reponse: attendue })}</Text> : null}
        </View>
      );
    }
    case 'ordre': {
      const parId = new Map(question.elements.map((e) => [e.id, e]));
      const ordre = Array.isArray(valeur) ? valeur : question.elements.map((e) => e.id);
      return (
        <View className="gap-2">
          {!desactive ? <Text className="font-texte text-sm leading-5 text-lettre-attenuee">{t('app.direct.ordreAide')}</Text> : null}
          {ordre.map((id, i) => {
            const bon = corrigee && bonneReponse[i] === id;
            const bord = corrigee ? (bon ? 'border-en-cours' : 'border-reporte') : 'border-filet';
            return (
              <View key={id} className={`${CHOIX} ${bord}`}>
                <Text className="flex-1 font-texte text-base leading-6 text-lettre">{`${i + 1}. ${parId.get(id)?.texte ?? ''}`}</Text>
                {!desactive ? (
                  <View className="flex-row items-center gap-1">
                    <Appui onPress={() => onChange(deplacer(ordre, i, -1))} disabled={i === 0} accessibilityRole="button" accessibilityLabel={t('app.direct.monter', { element: parId.get(id)?.texte })} className={`h-12 w-12 items-center justify-center ${i === 0 ? 'opacity-30' : ''}`}>
                      <Icone de={ArrowUp} taille={22} />
                    </Appui>
                    <Appui onPress={() => onChange(deplacer(ordre, i, 1))} disabled={i === ordre.length - 1} accessibilityRole="button" accessibilityLabel={t('app.direct.descendre', { element: parId.get(id)?.texte })} className={`h-12 w-12 items-center justify-center ${i === ordre.length - 1 ? 'opacity-30' : ''}`}>
                      <Icone de={ArrowDown} taille={22} />
                    </Appui>
                  </View>
                ) : null}
              </View>
            );
          })}
        </View>
      );
    }
    default:
      return <Text className="font-texte text-sm leading-5 text-lettre-attenuee">{t('app.direct.typeAbsent')}</Text>;
  }
}
