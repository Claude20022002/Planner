// Rôle : Applications › Projets (lot 13m) : les projets de filière publiés pour les groupes de l'étudiant, en deux groupes, ceux des cours et ceux de l'année (MOB-24), une carte par projet (titre, rattachement, prochain jalon), « Voir plus » ; hors réseau, la dernière liste gardée.
import { Fragment, useCallback, useState } from 'react';
import { ScrollView, Text, View } from 'react-native';
import { useFocusEffect, useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import ArrowLeft from 'lucide-react-native/icons/arrow-left';
import ChevronRight from 'lucide-react-native/icons/chevron-right';
import Ecran, { Message } from '../../board/Ecran';
import { dateLongue, heureCourte } from '../../etudes/format';
import { chargerProjets } from '../../projets/api';
import { grouperProjets, libelleRattachement } from '../../projets/lire';
import Appui from '../../ui/Appui';
import BoutonEntete from '../../ui/BoutonEntete';
import EtatLecture, { classerLecture } from '../../ui/EtatLecture';
import Icone from '../../ui/Icone';

const VIDE = { projets: [], page: 1, suite: false, garde: null };

/** Une carte lue en une fois : titre, rattachement, prochain jalon. */
function CarteProjet({ projet, ouvrir }) {
  const { t, i18n } = useTranslation();
  const rattachement = libelleRattachement(projet.rattachement, t);
  const jalon = projet.prochainJalon
    ? t('app.projets.prochainJalon', { titre: projet.prochainJalon.titre, date: dateLongue(projet.prochainJalon.date, i18n.language) })
    : t('app.projets.aucunJalon');
  return (
    <Appui
      onPress={ouvrir}
      accessibilityRole="button"
      accessibilityLabel={[projet.titre, rattachement, jalon].filter(Boolean).join('. ')}
      accessibilityHint={t('app.projets.ouvrirAide')}
      className="mx-4 mb-3 min-h-12 flex-row items-center gap-3 rounded-petit bg-cellule p-4"
    >
      <View className="flex-1 gap-1">
        <Text className="font-demi text-base text-lettre">{projet.titre}</Text>
        {rattachement ? <Text className="font-texte text-sm text-accent">{rattachement}</Text> : null}
        <Text className="font-texte text-sm text-lettre-attenuee">{jalon}</Text>
      </View>
      <Icone de={ChevronRight} taille={20} />
    </Appui>
  );
}

export default function Projets() {
  const { t, i18n } = useTranslation();
  const router = useRouter();
  const [liste, setListe] = useState(VIDE);
  const [chargement, setChargement] = useState(true);
  const [lecture, setLecture] = useState(null);
  const [suiteEchec, setSuiteEchec] = useState(false);

  const charger = useCallback(() => {
    setChargement(true);
    setLecture(null);
    chargerProjets().then(
      (premiere) => {
        setListe(premiere);
        setChargement(false);
      },
      (erreur) => {
        setChargement(false);
        setLecture(classerLecture(erreur) === 'horsLigne' ? 'horsLigne' : 'echec');
      }
    );
  }, []);

  useFocusEffect(useCallback(() => { charger(); }, [charger]));

  const suivants = async () => {
    setSuiteEchec(false);
    try {
      const suite = await chargerProjets(liste.page + 1);
      setListe((actuelle) => ({ ...actuelle, projets: [...actuelle.projets, ...suite.projets], page: suite.page, suite: suite.suite }));
    } catch {
      setSuiteEchec(true);
    }
  };

  return (
    <Ecran titre={t('app.projets.titre')} espaces={false} retour={<BoutonEntete icone={ArrowLeft} libelle={t('app.commun.retour')} onPress={() => router.back()} />}>
      <ScrollView contentContainerStyle={{ paddingTop: 12, paddingBottom: 16 }}>
        {liste.garde ? <Message discret>{t('app.projets.garde', { heure: heureCourte(liste.garde, i18n.language) })}</Message> : null}
        {chargement ? <EtatLecture etat="chargement" libelleChargement={t('app.commun.chargement')} /> : null}
        {!chargement && lecture ? (
          <EtatLecture etat={lecture} phrase={t(lecture === 'horsLigne' ? 'app.projets.horsLigne' : 'app.projets.echec')} libelleReessayer={t('app.tableau.reessayer')} onReessayer={charger} />
        ) : null}
        {!chargement && !lecture && liste.projets.length === 0 ? <EtatLecture etat="vide" phrase={t('app.projets.vide')} discret /> : null}
        {!lecture ? grouperProjets(liste.projets).map(({ cle, projets }) => (
          <Fragment key={cle}>
            {cle !== 'autres' ? <Text className="px-4 pb-2 pt-3 font-demi text-lg text-lettre" accessibilityRole="header">{t(`app.projets.groupes.${cle}`)}</Text> : null}
            {projets.map((projet) => <CarteProjet key={projet.id} projet={projet} ouvrir={() => router.push(`/projet/${projet.id}`)} />)}
          </Fragment>
        )) : null}
        {suiteEchec ? <EtatLecture etat="echec" phrase={t('app.projets.suite')} libelleReessayer={t('app.tableau.reessayer')} onReessayer={suivants} /> : null}
        {!lecture && liste.suite ? (
          <Appui onPress={suivants} accessibilityRole="button" className="min-h-12 items-center justify-center">
            <Text className="font-demi text-sm text-accent">{t('app.projets.plus')}</Text>
          </Appui>
        ) : null}
      </ScrollView>
    </Ecran>
  );
}
