// Rôle : onglet Planning : Semaine en grille (à l'ouverture), Mois et Liste, avec lecture hors ligne (avenant 2, § 10).
import { useMemo } from 'react';
import { RefreshControl, ScrollView, SectionList, Text } from 'react-native';
import { useTranslation } from 'react-i18next';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { formatDayLabel, groupByDay, toLocalISODate } from '../../../../shared/session.js';
import Ecran from '../../board/Ecran';
import { useTheme } from '../../theme';
import Apparition, { useCascade } from '../../ui/Apparition';
import BoutonCompte from '../../ui/BoutonCompte';
import EtatLecture from '../../ui/EtatLecture';
import { useMargeOnglets } from '../../verre/Verre';
import { ouvrirSeance } from '../../seance/ouvrir';
import BarreVues from '../../semaine/BarreVues';
import CarteSeance from '../../semaine/CarteSeance';
import GrilleSemaine from '../../semaine/GrilleSemaine';
import VueMois from '../../semaine/VueMois';
import usePlanning, { AUCUNE } from '../../semaine/usePlanning';
import { couleursRoue } from '../../ui/rafraichir';

/** Première lettre en majuscule, le reste tel quel */
const majuscule = (texte) => texte.charAt(0).toUpperCase() + texte.slice(1);
const CASCADE = 'planning';

/**
 * Planning, à la manière d'un agenda d'étudiant : la grille horaire de la semaine, le mois en
 * calendrier, ou la liste des séances par jour. Pas de vue Jour : la journée est dans l'onglet
 * Aujourd'hui (chef, 9 déc.). Toucher une séance ouvre son détail. La vue choisie est retenue sur
 * l'appareil ; la première fois, c'est la semaine.
 */
export default function Semaine() {
  const { couleurs } = useTheme();
  const margeBas = useMargeOnglets();
  const { t, i18n } = useTranslation();
  const { date: dateDuLien } = useLocalSearchParams();
  const router = useRouter();
  const ouvrir = (s) => ouvrirSeance(router, s);
  const p = usePlanning(dateDuLien);
  const { vue, resultat, aJour } = p;
  useCascade(CASCADE, aJour);
  // Tableau vide stable entre deux rendus (dépendance des mémos ci-dessous)
  const seances = aJour ? resultat.seances : AUCUNE;
  const evenements = aJour ? resultat.evenements : AUCUNE;
  const examens = aJour ? resultat.examens : AUCUNE;

  const sections = useMemo(() => groupByDay(seances).map(({ date, items }) => ({ title: formatDayLabel(date, i18n.language), data: items })), [seances, i18n.language]);
  const langue = i18n.language === 'en' ? 'en-GB' : 'fr-FR';
  // Casse normale : seule la première lettre en majuscule (« Novembre 2026 », « Semaine du 16 novembre »)
  const libelle = majuscule(p.parMois
    ? p.mois.toLocaleDateString(langue, { month: 'long', year: 'numeric' })
    : t('board.weekTitle', { date: formatDayLabel(toLocalISODate(p.lundi), i18n.language, { weekday: undefined }) }));

  const rafraichissement = <RefreshControl refreshing={p.rafraichit} onRefresh={p.rafraichir} {...couleursRoue(couleurs)} />;
  const echec = aJour && resultat.erreur ? (
    <EtatLecture etat="echec" phrase={t('app.tableau.erreur')} libelleReessayer={t('app.tableau.reessayer')} onReessayer={p.rafraichir} />
  ) : null;
  const vide = aJour && !resultat.erreur ? <EtatLecture etat="vide" phrase={t('app.semaine.vide')} /> : null;
  const defiler = { refreshControl: rafraichissement, contentContainerStyle: { paddingBottom: margeBas }, scrollIndicatorInsets: { bottom: margeBas } };
  const attente = <EtatLecture etat="chargement" libelleChargement={t('app.commun.chargement')} />;

  return (
    <Ecran titre={t('app.onglets.planning')} droite={<BoutonCompte />}>
      {vue ? <BarreVues vue={vue} choisirVue={p.choisirVue} libelle={libelle} actuel={p.actuel} avancer={p.avancer} revenir={p.revenir} /> : null}

      {aJour && resultat.horsLigne ? (
        <Text className="mx-4 mb-2 rounded-petit bg-cellule px-3 py-2 font-texte text-sm text-lettre-attenuee">
          {t('app.semaine.horsLigne', { heure: new Date(resultat.horsLigne).toLocaleString(langue, { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }) })}
        </Text>
      ) : null}

      {echec}
      {!aJour ? <ScrollView {...defiler}>{attente}</ScrollView> : null}
      {aJour && vue === 'liste' ? (
        <SectionList
          sections={sections}
          keyExtractor={(s) => String(s.id)}
          renderItem={({ item, index }) => <Apparition cle={CASCADE} rang={index}><CarteSeance seance={item} onPress={() => ouvrir(item)} /></Apparition>}
          renderSectionHeader={({ section }) => <Text className="bg-fond px-4 pb-1.5 pt-4 font-demi text-sm capitalize text-lettre-attenuee">{section.title}</Text>}
          stickySectionHeadersEnabled
          {...defiler}
          ListEmptyComponent={vide}
        />
      ) : null}
      {aJour && vue === 'grille' ? (
        <>
          {!resultat.erreur && seances.length === 0 ? vide : null}
          <GrilleSemaine lundi={p.lundi} seances={seances} onSeance={ouvrir} />
        </>
      ) : null}
      {aJour && vue === 'mois' ? (
        <ScrollView {...defiler}>
          {resultat.erreur ? null : <VueMois mois={p.mois} seances={seances} evenements={evenements} examens={examens} jourChoisi={p.jourChoisi} choisir={p.setJourChoisi} onSeance={ouvrir} />}
        </ScrollView>
      ) : null}
    </Ecran>
  );
}
