// Rôle : l'onglet Réponses d'un quiz (MOB-25, lot B) : les classes qui l'ont reçu et la réussite question par question en barres ; il se relit tout seul tant que le quiz est ouvert.
import { useCallback, useState } from 'react';
import { AppState, ScrollView, Text, View } from 'react-native';
import { useFocusEffect } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { chargerMesClasses } from '../../../classes/api';
import BarreAnimee, { partDe } from '../../../direct/suivi/BarreAnimee';
import { useTheme } from '../../../theme';
import EtatLecture, { classerLecture } from '../../../ui/EtatLecture';
import Groupe from '../../../ui/Groupe';
import { lireResultats, listerPassations } from '../api';
import { compte } from '../compte';
import { estDirect, rangerPassations } from '../historique';
import { LigneDonnee, LigneEnCours } from '../LignePassation';
import ListeParDix from '../ListeParDix';
import { pourcent, syntheseDe } from '../passation';
import TitreListe from '../TitreListe';

const RELECTURE_MS = 5000;

/** La passation montrée en barres : la plus récente à faire seul ; un direct a son propre écran. */
export const passationMontree = ({ enCours, donnes }) => [...enCours, ...donnes].find((p) => !estDirect(p)) ?? null;

function Question({ q }) {
  const { t, i18n } = useTranslation();
  const { couleurs } = useTheme();
  const reussite = pourcent(q.facilite, i18n.language);
  const reponses = compte(t, 'app.quizProf.reponsesQuestion', q.reponses);
  return (
    <View className="mx-4 mb-3 gap-2 rounded-carte bg-cellule p-4" accessible accessibilityLabel={`${q.rang}. ${q.enonce}. ${t('app.quizProf.reussiteQuestion', { valeur: reussite })}. ${reponses}`}>
      <Text className="font-demi text-base leading-6 text-lettre">{`${q.rang}. ${q.enonce}`}</Text>
      <BarreAnimee part={partDe(q.facilite ?? 0, 100)} couleur={couleurs.enCours} classe="h-4" />
      <View className="flex-row flex-wrap justify-between gap-x-3">
        <Text className="font-texte text-sm text-lettre">{t('app.quizProf.reussiteQuestion', { valeur: reussite })}</Text>
        <Text className="font-texte text-sm text-lettre-attenuee">{reponses}</Text>
      </View>
      {q.aCorriger ? <Text className="font-texte text-sm text-lettre-attenuee">{t('app.quizProf.aCorriger', { n: q.aCorriger })}</Text> : null}
    </View>
  );
}

export default function OngletReponses({ quiz }) {
  const { t, i18n } = useTranslation();
  const [lu, setLu] = useState(null);
  const [lecture, setLecture] = useState(null);
  const id = quiz.id_questionnaire;

  const lire = useCallback(async (classes) => {
    const [passations, lues] = await Promise.all([listerPassations(id), classes ?? chargerMesClasses().catch(() => [])]);
    const liste = Array.isArray(lues) ? lues : [];
    const rangees = rangerPassations(passations, [{ id_questionnaire: id }], liste);
    const montree = passationMontree(rangees);
    const synthese = montree?.copies_rendues ? syntheseDe(await lireResultats(montree.id_session)) : null;
    return { ...rangees, classes: liste, montree, synthese };
  }, [id]);

  const charger = useCallback(() => {
    setLecture(null);
    lire().then(setLu).catch((e) => setLecture(classerLecture(e)));
  }, [lire]);

  const suivre = Boolean(lu?.enCours.length);
  const classes = lu?.classes;
  useFocusEffect(useCallback(() => { charger(); }, [charger]));
  useFocusEffect(useCallback(() => {
    if (!suivre) return undefined;
    // Une relecture manquée garde ce qui est affiché : la suivante arrive cinq secondes après
    const tic = setInterval(() => { if (AppState.currentState === 'active') lire(classes).then(setLu).catch(() => {}); }, RELECTURE_MS);
    return () => clearInterval(tic);
  }, [suivre, lire, classes]));

  if (lecture) return <EtatLecture etat={lecture} phrase={t('app.quizProf.resultatsEchec')} libelleReessayer={t('app.tableau.reessayer')} onReessayer={charger} />;
  if (!lu) return <EtatLecture etat="chargement" />;
  const { enCours, donnes, montree, synthese } = lu;
  if (!enCours.length && !donnes.length) return <EtatLecture etat="vide" phrase={t('app.quizProf.jamaisDonne')} />;
  return (
    <ScrollView>
      <View className="pb-10">
        {enCours.length ? <TitreListe>{t('app.quizProf.enCoursTitre')}</TitreListe> : null}
        <Groupe>{enCours.map((p) => <LigneEnCours key={p.id_session} passation={p} />)}</Groupe>
        {synthese ? (
          <>
            <TitreListe>{montree.classe ? t('app.quizProf.reussiteDe', { classe: montree.classe }) : t('app.quizProf.parQuestion')}</TitreListe>
            <Text className="px-4 pb-3 font-demi text-base text-lettre" accessibilityLiveRegion="polite">
              {[compte(t, 'app.quizProf.copies', synthese.session.rendues), t('app.quizProf.moyenneCourte', { valeur: pourcent(synthese.statistiques.moyenne, i18n.language) })].join(', ')}
            </Text>
            {synthese.questions.map((q) => <Question key={q.id_question ?? q.rang} q={q} />)}
          </>
        ) : null}
        {donnes.length ? <TitreListe>{t('app.quizProf.dejaDonnes')}</TitreListe> : null}
        <ListeParDix liste={donnes} libelle={t('app.quizProf.dejaDonnes')} rendre={(p) => <LigneDonnee key={p.id_session} passation={p} />} />
      </View>
    </ScrollView>
  );
}
