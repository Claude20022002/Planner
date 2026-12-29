// Rôle : synthèse des résultats d'une passation (MOB-16 lot 6) : chiffres de la classe et réussite question par question, sans aucun nom (avenant, Q3).
import { Text, View } from 'react-native';
import { useTranslation } from 'react-i18next';
import { compte } from './compte';
import { pourcent } from './passation';

const Chiffre = ({ libelle, valeur }) => (
  <View className="min-w-36 flex-1 gap-1 rounded-petit bg-fond p-3" accessible accessibilityLabel={`${libelle} : ${valeur}`}>
    <Text className="font-texte text-sm text-lettre-attenuee">{libelle}</Text>
    <Text className="font-demi text-2xl text-lettre">{valeur}</Text>
  </View>
);

/** `synthese` : la vue de syntheseDe (passation.js). Un direct a des participants, pas de copies. */
export default function Synthese({ synthese }) {
  const { t, i18n } = useTranslation();
  const langue = i18n.language ?? 'fr';
  const { session, statistiques: st, questions } = synthese;
  return (
    <View className="gap-3">
      <View className="mx-4 flex-row flex-wrap gap-2">
        <Chiffre libelle={t(session.direct ? 'app.quizProf.participants' : 'app.quizProf.rendues')} valeur={String(session.rendues)} />
        {session.direct ? null : <Chiffre libelle={t('app.quizProf.enCoursCopies')} valeur={String(session.enCours)} />}
        <Chiffre libelle={t('app.quizProf.moyenne')} valeur={pourcent(st.moyenne, langue)} />
        <Chiffre libelle={t('app.quizProf.reussite')} valeur={pourcent(st.reussite, langue)} />
      </View>
      {st.copies ? (
        <Text className="mx-4 font-texte text-sm text-lettre-attenuee">
          {t('app.quizProf.mediane')} : {pourcent(st.mediane, langue)} · {t('app.quizProf.ecart', { min: pourcent(st.min, langue), max: pourcent(st.max, langue) })}
        </Text>
      ) : (
        <Text className="mx-4 font-texte text-sm text-lettre">{t(session.direct ? 'app.quizProf.aucunParticipant' : 'app.quizProf.aucuneCopie')}</Text>
      )}
      <Text className="mx-4 pt-2 font-demi text-sm text-lettre-attenuee" accessibilityRole="header">{t('app.quizProf.parQuestion')}</Text>
      {questions.map((q) => (
        <View key={q.id_question ?? q.rang} className="mx-4 gap-1 rounded-carte bg-cellule p-4">
          <Text className="font-demi text-base text-lettre">
            {q.rang}. {q.enonce}
          </Text>
          <Text className="font-texte text-sm text-lettre">
            {t('app.quizProf.reussiteQuestion', { valeur: pourcent(q.facilite, langue) })} · {compte(t, 'app.quizProf.reponsesQuestion', q.reponses)}
          </Text>
          {q.sansReponse ? <Text className="font-texte text-sm text-lettre-attenuee">{t('app.quizProf.sansReponse', { n: q.sansReponse })}</Text> : null}
          {q.aCorriger ? <Text className="font-texte text-sm text-lettre-attenuee">{t('app.quizProf.aCorriger', { n: q.aCorriger })}</Text> : null}
        </View>
      ))}
      {session.direct ? <View className="h-4" /> : <Text className="mx-4 pb-4 font-texte text-sm text-lettre-attenuee">{t('app.quizProf.surSite')}</Text>}
    </View>
  );
}
