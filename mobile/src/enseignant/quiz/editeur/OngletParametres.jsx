// Rôle : l'onglet Paramètres d'un quiz (MOB-25, lot B) : temps, essais, ordre, correction. Chaque réglage s'enregistre seul, un court instant après le dernier toucher.
import { useCallback, useEffect, useRef, useState } from 'react';
import { ScrollView, Text, View } from 'react-native';
import { useTranslation } from 'react-i18next';
import ChampPas from '../../../formulaire/ChampPas';
import Interrupteur from '../../../formulaire/Interrupteur';
import ErreurAction from '../../../ui/ErreurAction';
import Groupe from '../../../ui/Groupe';
import LigneChoix from '../LigneChoix';
import TitreListe from '../TitreListe';

const CORRECTIONS = ['immediate', 'fin', 'score', 'jamais'];
const ATTENTE_MS = 600;

/**
 * `reglages` : ceux que l'écran montre ; `onModifier({ reglages })` rend vrai si Planner les a gardés, sinon l'écran reprend
 * ceux du quiz. Les réglages touchés à la suite partent ensemble, et ce qui attend part aussi quand on quitte l'onglet.
 */
export function useReglages(quiz, onModifier) {
  const [reglages, setReglages] = useState(quiz.reglages);
  const attente = useRef({ champs: null, minuterie: null });
  const dernier = useRef({ onModifier, avant: quiz.reglages });
  useEffect(() => { dernier.current = { onModifier, avant: quiz.reglages }; }, [onModifier, quiz.reglages]);

  const envoyer = useCallback(async () => {
    const { champs, minuterie } = attente.current;
    clearTimeout(minuterie);
    attente.current = { champs: null, minuterie: null };
    if (!champs) return;
    const garde = await dernier.current.onModifier({ reglages: champs });
    if (!garde && !attente.current.champs) setReglages(dernier.current.avant);
  }, []);
  useEffect(() => () => { envoyer(); }, [envoyer]);

  const changer = (cle, valeur) => {
    setReglages((avant) => ({ ...avant, [cle]: valeur }));
    clearTimeout(attente.current.minuterie);
    attente.current = { champs: { ...attente.current.champs, [cle]: valeur }, minuterie: setTimeout(envoyer, ATTENTE_MS) };
  };
  return [reglages, changer];
}

const Bloc = ({ children }) => <View className="mx-4 gap-2 rounded-carte bg-cellule p-4">{children}</View>;

export default function OngletParametres({ quiz, refus, onModifier }) {
  const { t } = useTranslation();
  const [r, changer] = useReglages(quiz, onModifier);
  const oui = (cle, inverse = false) => (
    <Interrupteur libelle={t(`app.quizProf.reglages.${cle}`)} valeur={inverse ? r[cle] !== 'lineaire' : r[cle] === true} onChanger={(v) => changer(cle, inverse ? (v ? 'libre' : 'lineaire') : v)} />
  );
  return (
    <ScrollView>
      <View className="pb-10">
        {refus ? <View className="px-4 pt-3"><ErreurAction>{refus}</ErreurAction></View> : null}
        <Text className="px-4 pt-3 font-texte text-sm leading-5 text-lettre-attenuee">{t('app.quizProf.reglages.portee')}</Text>
        <TitreListe>{t('app.quizProf.reglages.passer')}</TitreListe>
        <Bloc>
          <ChampPas libelle={t('app.quizProf.reglages.duree_min')} valeur={r.duree_min} pas={5} max={600} affiche={r.duree_min ? t('app.quizProf.reglages.minutes', { n: r.duree_min }) : t('app.quizProf.reglages.sansLimite')} onChanger={(v) => changer('duree_min', v)} />
          <ChampPas libelle={t('app.quizProf.reglages.tentatives_max')} valeur={r.tentatives_max} max={20} affiche={r.tentatives_max ? String(r.tentatives_max) : t('app.quizProf.reglages.sansLimite')} onChanger={(v) => changer('tentatives_max', v)} />
          {oui('melanger_questions')}
          {oui('melanger_options')}
          {oui('navigation', true)}
        </Bloc>
        <TitreListe>{t('app.quizProf.reglages.corriger')}</TitreListe>
        <View accessibilityRole="radiogroup" accessibilityLabel={t('app.quizProf.reglages.corriger')}>
          <Groupe>
            {CORRECTIONS.map((c) => <LigneChoix key={c} titre={t(`app.quizProf.reglages.corrections.${c}`)} detail={t(`app.quizProf.reglages.corrections.${c}Aide`)} actif={r.correction === c} onPress={() => changer('correction', c)} />)}
          </Groupe>
        </View>
        <TitreListe>{t('app.quizProf.reglages.noter')}</TitreListe>
        <Bloc>
          {oui('notation_partielle')}
          <ChampPas libelle={t('app.quizProf.reglages.seuil_reussite')} valeur={r.seuil_reussite} pas={5} max={100} affiche={t('app.quizProf.reglages.pourcent', { n: r.seuil_reussite })} onChanger={(v) => changer('seuil_reussite', v)} />
        </Bloc>
      </View>
    </ScrollView>
  );
}
