// Rôle : une question de partie ClassQuiz (chrono et saisie), au style NativeWind.
import { useEffect, useMemo, useState } from 'react';
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, Text, TextInput, View } from 'react-native';
import { useTranslation } from 'react-i18next';
import { SvgXml } from 'react-native-svg';
import ChevronDown from 'lucide-react-native/icons/chevron-down';
import ChevronUp from 'lucide-react-native/icons/chevron-up';
import Square from 'lucide-react-native/icons/square';
import SquareCheck from 'lucide-react-native/icons/square-check';
import { couleurs as jetons } from '../../../shared/charte/index.js';
import { COULEURS_REPONSES } from '../../../shared/quiz/couleurs.js';
import { FORMES_KAHOOT } from './formes';
import { ordreAffichage, reponseCases, texteSimple } from './partie';
import { useTheme } from '../theme';
import Appui from '../ui/Appui';
import Icone from '../ui/Icone';
import { SAISIE_GRANDE } from '../ui/saisie';

const BLANC = { color: jetons.blanc };

/** Question d'une partie : le chrono, puis la saisie selon le type. Les pas répétés restent sans animation. */
export default function QuestionPartie({ question: q, mode, finLe, repondre, tempsEcoule }) {
  const { t } = useTranslation();
  const { couleurs } = useTheme();
  const [restant, setRestant] = useState(() => Math.max(0, Math.ceil((finLe - Date.now()) / 1000)));
  const [cochees, setCochees] = useState([]);
  const [texte, setTexte] = useState('');
  const bornes = q.type === 'RANGE' ? { min: Number(q.answers?.min ?? 0), max: Number(q.answers?.max ?? 100) } : null;
  const [valeur, setValeur] = useState(() => (bornes ? Math.round((bornes.min + bornes.max) / 2) : 0));
  const [ordre, setOrdre] = useState(() => (q.type === 'ORDER' && Array.isArray(q.answers) ? q.answers.map((a) => a.answer) : []));
  const reponses = Array.isArray(q.answers) ? q.answers : [];
  const affichage = useMemo(() => ordreAffichage(reponses.length, ['ABCD', 'CHECK'].includes(q.type) ? mode : 'kahoot'), [reponses.length, q.type, mode]);
  const kahoot = mode === 'kahoot';

  useEffect(() => {
    const minuterie = setInterval(() => {
      const s = Math.max(0, Math.ceil((finLe - Date.now()) / 1000));
      setRestant(s);
      if (s === 0) {
        clearInterval(minuterie);
        tempsEcoule();
      }
    }, 250);
    return () => clearInterval(minuterie);
  }, [finLe, tempsEcoule]);

  const tuile = (origine, position, { actif = false, onPress }) => {
    const reponse = reponses[origine];
    return (
      <Appui
        key={origine}
        onPress={onPress}
        exterieur="w-[48%] grow"
        style={{ backgroundColor: reponse?.color ?? COULEURS_REPONSES[position % 4] }}
        className={`min-h-32 h-full w-full items-center justify-center rounded-petit p-3 ${actif ? 'border-4 border-lettre' : ''}`}
        accessibilityRole={q.type === 'CHECK' ? 'checkbox' : 'button'}
        accessibilityState={q.type === 'CHECK' ? { checked: actif } : undefined}
        accessibilityLabel={kahoot ? t('app.quiz.reponse', { n: position + 1 }) : texteSimple(reponse?.answer)}
      >
        {kahoot ? <SvgXml xml={FORMES_KAHOOT[origine % 4]} width={64} height={64} color={jetons.blanc} /> : <Text className="text-center font-texte text-lg" style={BLANC}>{texteSimple(reponse?.answer)}</Text>}
        {q.type === 'CHECK' ? (
          <View className="absolute end-2 top-2">
            <Icone de={actif ? SquareCheck : Square} taille={22} couleur={jetons.blanc} />
          </View>
        ) : null}
      </Appui>
    );
  };

  const valider = (envoi, desactive = false) => (
    <Appui onPress={envoi} disabled={desactive} accessibilityRole="button" className={`mt-2 min-h-12 items-center justify-center rounded-petit bg-accent px-4 ${desactive ? 'opacity-50' : ''}`}>
      <Text className="font-gras text-lg text-sur-accent">{t('app.quiz.valider')}</Text>
    </Appui>
  );

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView contentContainerStyle={{ flexGrow: 1 }} keyboardShouldPersistTaps="handled">
        <View className="gap-4 p-4">
          <View className="flex-row items-center gap-3">
            <View className="h-14 w-14 items-center justify-center rounded-pilule border-2 border-annule" accessibilityLabel={t('app.quiz.secondes', { n: restant })}>
              <Text className="font-gras text-2xl text-lettre">{restant}</Text>
            </View>
            <Text className="flex-1 font-gras text-lg leading-7 text-lettre">{kahoot && ['ABCD', 'CHECK', 'VOTING'].includes(q.type) ? t('app.quiz.regardezEcran') : texteSimple(q.question)}</Text>
          </View>

          {['ABCD', 'VOTING'].includes(q.type) ? <View className="flex-row flex-wrap gap-2">{affichage.map((o, i) => tuile(o, i, { onPress: () => repondre(reponses[o]?.answer) }))}</View> : null}

          {q.type === 'CHECK' ? (
            <>
              <View className="flex-row flex-wrap gap-2">
                {affichage.map((o, i) => tuile(o, i, { actif: cochees.includes(o), onPress: () => setCochees((c) => (c.includes(o) ? c.filter((x) => x !== o) : [...c, o])) }))}
              </View>
              {valider(() => repondre(reponseCases(cochees)), cochees.length === 0)}
            </>
          ) : null}

          {q.type === 'TEXT' ? (
            <>
              <TextInput
                value={texte}
                onChangeText={setTexte}
                maxLength={200}
                autoFocus
                placeholder={t('app.quiz.votreReponse')}
                placeholderTextColor={couleurs.lettreAttenuee}
                className="min-h-12 rounded-commande border border-bord px-3 font-texte text-lettre"
                style={SAISIE_GRANDE}
                accessibilityLabel={t('app.quiz.votreReponse')}
                onSubmitEditing={() => texte.trim() && repondre(texte.trim())}
              />
              {valider(() => repondre(texte.trim()), !texte.trim())}
            </>
          ) : null}

          {q.type === 'RANGE' && bornes ? (
            <>
              <View className="flex-row items-center justify-center gap-2" accessibilityRole="adjustable" accessibilityValue={{ min: bornes.min, max: bornes.max, now: valeur }}>
                {[-10, -1].map((pas) => (
                  <Pressable key={pas} onPress={() => setValeur((v) => Math.max(bornes.min, v + pas))} className="h-12 min-w-12 items-center justify-center rounded-commande border border-filet" accessibilityRole="button" accessibilityLabel={String(pas)}>
                    <Text className="font-texte text-base text-lettre">{pas}</Text>
                  </Pressable>
                ))}
                <Text className="min-w-20 text-center font-gras text-3xl text-lettre">{valeur}</Text>
                {[1, 10].map((pas) => (
                  <Pressable key={pas} onPress={() => setValeur((v) => Math.min(bornes.max, v + pas))} className="h-12 min-w-12 items-center justify-center rounded-commande border border-filet" accessibilityRole="button" accessibilityLabel={`+${pas}`}>
                    <Text className="font-texte text-base text-lettre">+{pas}</Text>
                  </Pressable>
                ))}
              </View>
              <Text className="text-center font-texte text-base text-lettre-attenuee">{`${bornes.min} - ${bornes.max}`}</Text>
              {valider(() => repondre(valeur))}
            </>
          ) : null}

          {q.type === 'ORDER' ? (
            <>
              {ordre.map((choix, i) => (
                <View key={choix} className="min-h-12 flex-row items-center gap-2 rounded-commande border border-filet ps-3">
                  <Text className="w-5 font-gras text-lg text-lettre-attenuee">{i + 1}</Text>
                  <Text className="flex-1 font-texte text-lg text-lettre">{texteSimple(choix)}</Text>
                  {[-1, 1].map((sens) => {
                    const bloque = i + sens < 0 || i + sens >= ordre.length;
                    return (
                      <Pressable
                        key={sens}
                        disabled={bloque}
                        onPress={() => setOrdre((liste) => { const copie = [...liste]; [copie[i], copie[i + sens]] = [copie[i + sens], copie[i]]; return copie; })}
                        className={`h-12 w-12 items-center justify-center ${bloque ? 'opacity-30' : ''}`}
                        accessibilityRole="button"
                        accessibilityLabel={t(sens < 0 ? 'app.quiz.monter' : 'app.quiz.descendre', { choix: texteSimple(choix) })}
                      >
                        <Icone de={sens < 0 ? ChevronUp : ChevronDown} couleur={couleurs.lettre} />
                      </Pressable>
                    );
                  })}
                </View>
              ))}
              {valider(() => repondre(null, ordre))}
            </>
          ) : null}
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
