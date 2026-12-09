// Rôle : onglet Planning : Jour (à l'ouverture), Liste, Semaine en grille et Mois, avec lecture hors ligne (avenant 2, § 10).
import { useMemo } from 'react';
import { RefreshControl, ScrollView, SectionList, Text, View } from 'react-native';
import { useTranslation } from 'react-i18next';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { formatDayLabel, groupByDay, toLocalISODate } from '../../../../shared/session.js';
import Ecran, { Message } from '../../board/Ecran';
import { useTheme } from '../../theme';
import Apparition, { useCascade } from '../../ui/Apparition';
import BoutonCompte from '../../ui/BoutonCompte';
import { SqueletteListe } from '../../ui/Squelette';
import { useMargeOnglets } from '../../verre/Verre';
import { ouvrirSeance } from '../../seance/ouvrir';
import BarreVues from '../../semaine/BarreVues';
import CarteSeance from '../../semaine/CarteSeance';
import GrilleSemaine from '../../semaine/GrilleSemaine';
import VueJour from '../../semaine/VueJour';
import VueMois from '../../semaine/VueMois';
import usePlanning, { AUCUNE } from '../../semaine/usePlanning';

/** Première lettre en majuscule, le reste tel quel */
const majuscule = (texte) => texte.charAt(0).toUpperCase() + texte.slice(1);
const CASCADE = 'planning';

/**
 * Planning, à la manière d'un agenda d'étudiant : le jour, la liste des séances par jour, la grille
 * horaire de la semaine, ou le mois en calendrier. Toucher une séance ouvre son détail. La vue
 * choisie est retenue sur l'appareil ; la première fois, c'est le jour.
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
  const libelle = majuscule(p.parJour
    ? new Date(`${p.jourChoisi}T12:00:00`).toLocaleDateString(langue, { weekday: 'long', day: 'numeric', month: 'long' })
    : p.parMois
    ? p.mois.toLocaleDateString(langue, { month: 'long', year: 'numeric' })
    : t('board.weekTitle', { date: formatDayLabel(toLocalISODate(p.lundi), i18n.language, { weekday: undefined }) }));

  const rafraichissement = <RefreshControl refreshing={p.rafraichit} onRefresh={p.rafraichir} tintColor={couleurs.lettre} colors={[couleurs.accent]} />;
  const vide = aJour ? <Message>{t(resultat.erreur ? 'app.tableau.erreur' : 'app.semaine.vide')}</Message> : null;
  const defiler = { refreshControl: rafraichissement, contentContainerStyle: { paddingBottom: margeBas }, scrollIndicatorInsets: { bottom: margeBas } };
  const attente = <View className="px-4 pt-2"><SqueletteListe nombre={3} libelle={t('app.commun.chargement')} /></View>;

  return (
    <Ecran titre={t('app.onglets.planning')} droite={<BoutonCompte />}>
      {vue ? <BarreVues vue={vue} choisirVue={p.choisirVue} libelle={libelle} actuel={p.actuel} avancer={p.avancer} revenir={p.revenir} /> : null}

      {aJour && resultat.horsLigne ? (
        <Text className="mx-4 mb-2 rounded-petit bg-cellule px-3 py-2 font-texte text-sm text-lettre-attenuee">
          {t('app.semaine.horsLigne', { heure: new Date(resultat.horsLigne).toLocaleString(langue, { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }) })}
        </Text>
      ) : null}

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
      {aJour && vue === 'jour' ? (
        <ScrollView {...defiler}>
          {resultat.erreur ? vide : <VueJour lundi={p.lundi} jourChoisi={p.jourChoisi} choisir={p.setJourChoisi} seances={seances} evenements={evenements} examens={examens} onSeance={ouvrir} cascade={CASCADE} />}
        </ScrollView>
      ) : null}
      {aJour && vue === 'grille' ? <GrilleSemaine lundi={p.lundi} seances={seances} onSeance={ouvrir} /> : null}
      {aJour && vue === 'mois' ? (
        <ScrollView {...defiler}>
          {resultat.erreur ? vide : <VueMois mois={p.mois} seances={seances} evenements={evenements} examens={examens} jourChoisi={p.jourChoisi} choisir={p.setJourChoisi} onSeance={ouvrir} />}
        </ScrollView>
      ) : null}
    </Ecran>
  );
}
