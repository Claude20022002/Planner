// Rôle : score, équipes, podium et nuages de mots d'un quiz, pour l'étudiant.
import { useEffect, useState } from 'react';
import { ScrollView, Text, View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import ArrowLeft from 'lucide-react-native/icons/arrow-left';
import Ecran, { Message } from '../../board/Ecran';
import { chargerResultatsQuiz } from '../../api/donnees';
import QuizFerme from '../../quiz/QuizFerme';
import useClassQuiz from '../../hooks/useClassQuiz';
import { useTheme } from '../../theme';
import BoutonEntete from '../../ui/BoutonEntete';
import { SqueletteListe } from '../../ui/Squelette';

/**
 * Résultats d'un quiz : le score et le rang, le défi par équipes, le podium et les nuages de mots
 * des réponses libres.
 */
export default function Resultats() {
  const { t, i18n } = useTranslation();
  const router = useRouter();
  const { couleurs, scene } = useTheme();
  const { id } = useLocalSearchParams();
  const [donnees, setDonnees] = useState(null);
  const [erreur, setErreur] = useState(false);
  const { pret, actif } = useClassQuiz();
  const ferme = pret && !actif;

  useEffect(() => {
    if (!actif || !/^\d{1,10}$/.test(String(id ?? ''))) return;
    chargerResultatsQuiz(id).then(setDonnees, () => setErreur(true));
  }, [id, actif]);

  const nombre = (n) => Number(n ?? 0).toLocaleString(i18n.language === 'en' ? 'en-GB' : 'fr-FR');
  const p = donnees?.partie;
  const meilleure = Math.max(1, ...(donnees?.equipes ?? []).map((e) => e.moyenne));
  const teintes = [couleurs.lettre, couleurs.enCours, couleurs.lettreAttenuee];
  const retour = (
    <BoutonEntete icone={ArrowLeft} libelle={t('app.commun.retour')} onPress={() => (router.canGoBack() ? router.back() : router.replace('/'))} />
  );
  const identifiantValide = /^\d{1,10}$/.test(String(id ?? ''));

  return (
    <Ecran titre={t('app.resultats.titre')} retour={retour} espaces={false}>
      <ScrollView contentContainerStyle={{ paddingBottom: 32 }}>
        {ferme ? <QuizFerme /> : null}
        {!ferme && (erreur || !identifiantValide) ? <Message>{t('app.resultats.erreur')}</Message> : null}
        {!ferme && !donnees && !erreur && identifiantValide ? <View className="px-4 pt-4"><SqueletteListe libelle={t('app.commun.chargement')} /></View> : null}
        {donnees ? (
          <>
            <View className="gap-1 px-4 pt-4">
              <Text className="font-gras text-2xl text-lettre" accessibilityRole="header">{p.titre}</Text>
              {p.module?.nom ? <Text className="font-texte text-sm text-lettre-attenuee">{p.module.nom}</Text> : null}
              <Text className="font-texte text-sm text-lettre-attenuee">{t('app.resultats.joueurs', { count: p.nb_joueurs ?? 0 })}</Text>
            </View>

            {donnees.moi ? (
              <View className="mx-4 mt-4 flex-row items-baseline gap-1.5 rounded-carte p-4" style={{ backgroundColor: scene.ciel }} accessible accessibilityLabel={t('app.resultats.monScoreLu', { score: donnees.moi.score, count: donnees.moi.rang, ordinal: true, total: p.nb_joueurs })}>
                <Text className="font-gras text-5xl" style={{ color: scene.texte }}>{nombre(donnees.moi.score)}</Text>
                <Text className="font-texte text-lg" style={{ color: scene.texteAttenue }}>{t('app.resultats.unitePoints', { count: donnees.moi.score })}</Text>
                <View className="flex-1" />
                <View className="items-end">
                  <Text className="font-gras text-lg" style={{ color: scene.texte }}>{t('app.resultats.rang', { count: donnees.moi.rang, ordinal: true, total: p.nb_joueurs })}</Text>
                  {p.nb_questions ? <Text className="font-texte text-sm" style={{ color: scene.texteAttenue }}>{t('app.resultats.bonnes', { bonnes: donnees.moi.bonnes, total: p.nb_questions })}</Text> : null}
                </View>
              </View>
            ) : null}

            {donnees.equipes.length ? (
              <View>
                <Text className="px-4 pb-2 pt-5 font-demi text-base text-lettre" accessibilityRole="header">{t('app.resultats.equipes')}</Text>
                {donnees.equipes.map((e) => (
                  <View key={e.id_groupe} className="flex-row items-center gap-3 px-4 py-2" accessible accessibilityLabel={`${e.rang}. ${e.nom} : ${t('app.resultats.moyenne', { moyenne: e.moyenne, count: e.joueurs })}`}>
                    <Text className={`w-6 font-gras text-xl ${e.rang === 1 ? 'text-lettre' : 'text-lettre-attenuee'}`}>{e.rang}</Text>
                    <View className="flex-1 gap-1.5">
                      <View className="flex-row justify-between">
                        <Text className="font-demi text-base text-lettre">{e.nom}</Text>
                        <Text className="font-texte text-sm text-lettre-attenuee">{t('app.resultats.moyenne', { moyenne: nombre(e.moyenne), count: e.joueurs })}</Text>
                      </View>
                      <View className="h-2 overflow-hidden rounded-pilule bg-filet">
                        <View className="h-2 rounded-pilule" style={{ width: `${Math.round((100 * e.moyenne) / meilleure)}%`, backgroundColor: e.rang === 1 ? couleurs.enCours : couleurs.lettreAttenuee }} />
                      </View>
                    </View>
                  </View>
                ))}
              </View>
            ) : null}

            <Text className="px-4 pb-2 pt-5 font-demi text-base text-lettre" accessibilityRole="header">{t('app.resultats.podium')}</Text>
            {donnees.classement.map((c) => (
              <View key={c.pseudo} className={`min-h-12 flex-row items-center gap-3 border-b border-filet px-4 ${donnees.moi?.pseudo === c.pseudo ? 'bg-cellule' : ''}`}>
                <Text className="w-6 font-gras text-lg text-lettre-attenuee">{c.rang}</Text>
                <Text className="flex-1 font-demi text-base text-lettre" numberOfLines={1}>{c.pseudo}</Text>
                <Text className="font-texte text-lg text-lettre">{nombre(c.score)}</Text>
              </View>
            ))}

            {donnees.nuages.map((n) => (
              <View key={n.index}>
                <Text className="px-4 pb-2 pt-5 font-demi text-base text-lettre" accessibilityRole="header">{t('app.resultats.nuage')}</Text>
                <Text className="mb-2 px-4 font-texte text-sm text-lettre-attenuee">{n.question}</Text>
                <View className="mx-4 flex-row flex-wrap items-center justify-center gap-3 rounded-carte bg-cellule p-3.5" accessibilityRole="list">
                  {n.mots.map((m, i) => {
                    const max = n.mots[0]?.nombre || 1;
                    return (
                      <Text
                        key={m.texte}
                        accessibilityLabel={`${m.texte} : ${t('app.resultats.reponses', { count: m.nombre })}`}
                        className="font-gras"
                        style={{ fontSize: 15 + 22 * Math.sqrt(m.nombre / max), color: teintes[i % teintes.length] }}
                      >
                        {m.texte}
                      </Text>
                    );
                  })}
                </View>
              </View>
            ))}
          </>
        ) : null}
      </ScrollView>
    </Ecran>
  );
}
