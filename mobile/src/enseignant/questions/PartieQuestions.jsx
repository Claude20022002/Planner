// Rôle : partie Questions d'une classe de l'enseignant (MOB-16, lot 4) : les fils du groupe, filtres, page suivante, vides et erreur ; un fil s'ouvre pour y répondre.
// Rien n'est gardé sur le téléphone : la liste se relit à chaque retour sur la classe (§ 7 du plan).
import { useCallback, useRef, useState } from 'react';
import { Text, View } from 'react-native';
import { useFocusEffect, useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { chargerFilsQuestions } from '../../api/donnees';
import { filtreServeur, FILTRES, fusionnerFils, libelleAuteur, libelleEtat } from '../../questions/logique';
import { textesQuestions } from '../../questions/textes';
import Appui from '../../ui/Appui';
import EtatLecture, { classerLecture } from '../../ui/EtatLecture';

const VIDE = { fils: null, curseur: null, lecture: null, suite: false };

export default function PartieQuestions({ idCours, idGroupe }) {
  const router = useRouter();
  const { t, i18n } = useTranslation();
  const tx = textesQuestions(i18n.language).questions;
  const [filtre, setFiltre] = useState('toutes');
  const [etat, setEtat] = useState(VIDE);
  const requete = useRef(0);

  // Une page ; `apres` = curseur de la suivante. Seule la dernière demande s'affiche (filtre changé, classe quittée).
  const charger = useCallback(async (apres = null) => {
    const n = ++requete.current;
    setEtat((e) => ({ ...e, lecture: null, suite: Boolean(apres) }));
    try {
      const page = await chargerFilsQuestions(idCours, idGroupe, { filtre: filtreServeur(filtre), curseur: apres ?? undefined });
      if (n !== requete.current) return;
      setEtat((e) => ({ fils: apres ? fusionnerFils(e.fils ?? [], page?.fils ?? []) : (page?.fils ?? []), curseur: page?.curseur ?? null, lecture: null, suite: false }));
    } catch (erreur) {
      if (n === requete.current) setEtat((e) => ({ ...e, lecture: classerLecture(erreur), suite: false }));
    }
  }, [idCours, idGroupe, filtre]);

  useFocusEffect(useCallback(() => { charger(); }, [charger]));

  const choisir = (f) => {
    setFiltre(f);
    setEtat(VIDE);
  };

  const ouvrir = (fil) => router.push({ pathname: '/classes/question', params: { classe: `${idCours}-${idGroupe}`, fil: String(fil.id_question) } });

  return (
    <View className="gap-3 px-4 pt-4 pb-10">
      <View className="flex-row flex-wrap gap-2" accessibilityRole="tablist">
        {FILTRES.map((f) => (
          <Appui key={f} onPress={() => choisir(f)} accessibilityRole="tab" accessibilityLabel={t(`app.questionsClasse.filtres.${f}`)} accessibilityState={{ selected: filtre === f }} className={`min-h-12 justify-center rounded-pilule px-4 ${filtre === f ? 'bg-accent' : 'border border-filet'}`}>
            <Text className={filtre === f ? 'font-demi text-base text-sur-accent' : 'font-texte text-base text-lettre'}>{t(`app.questionsClasse.filtres.${f}`)}</Text>
          </Appui>
        ))}
      </View>
      {etat.lecture ? <EtatLecture etat={etat.lecture} phrase={t('app.questionsClasse.echec')} libelleReessayer={t('app.tableau.reessayer')} onReessayer={() => charger()} /> : null}
      {etat.fils && !etat.fils.length && !etat.lecture ? (
        <Text className="font-texte text-base leading-6 text-lettre">{t(filtre === 'toutes' ? 'app.questionsClasse.vide' : 'app.questionsClasse.videFiltre')}</Text>
      ) : null}
      {(etat.fils ?? []).map((fil) => {
        const detail = [libelleEtat(fil.etat, tx), libelleAuteur(fil.auteur, tx)].filter(Boolean).join(', ');
        return (
          <Appui key={fil.id_question} onPress={() => ouvrir(fil)} accessibilityRole="button" accessibilityLabel={`${fil.titre}. ${detail}`} className="gap-1 rounded-petit bg-cellule px-4 py-3">
            <Text className="font-demi text-base text-lettre" numberOfLines={2}>{fil.titre}</Text>
            <Text className="font-texte text-sm text-lettre-attenuee">{detail}</Text>
          </Appui>
        );
      })}
      {etat.curseur && !etat.lecture ? (
        <Appui onPress={() => charger(etat.curseur)} disabled={etat.suite} accessibilityRole="button" accessibilityLabel={t('app.questionsClasse.suivantes')} className="min-h-12 items-center justify-center rounded-petit border border-filet px-4">
          <Text className="font-demi text-base text-lettre">{t('app.questionsClasse.suivantes')}</Text>
        </Appui>
      ) : null}
    </View>
  );
}
