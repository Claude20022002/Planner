import { useCallback, useEffect, useMemo, useState } from 'react';
import { Pressable, RefreshControl, ScrollView, SectionList, Text, View } from 'react-native';
import { useTranslation } from 'react-i18next';
import { useLocalSearchParams } from 'expo-router';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { formatDayLabel, groupByDay, toLocalISODate } from '../../../../shared/session.js';
import { maintenantEcole } from '../../../../shared/dates.js';
import Ecran, { Message } from '../../board/Ecran';
import { chargerSeances } from '../../api/donnees';
import { ecrireCache, lireCache } from '../../cache';
import useRafraichissement from '../../hooks/useRafraichissement';
import CarteSeance from '../../semaine/CarteSeance';
import FicheSeance from '../../semaine/FicheSeance';
import GrilleSemaine from '../../semaine/GrilleSemaine';
import VueMois, { debutGrilleMois } from '../../semaine/VueMois';
import { CIBLE_TACTILE, creerStyles, espace, useTheme } from '../../theme';
import { useMargeOnglets } from '../../verre/Verre';
import Bouton from '../../ui/Bouton';
import Choix from '../../ui/Choix';
import EtatVide from '../../ui/EtatVide';
import Icone from '../../ui/Icone';

const VUES = ['liste', 'grille', 'mois'];
const CLE_VUE = 'iplanner.semaine.vue';

const lundiDe = (date) => {
  const d = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  d.setDate(d.getDate() - ((d.getDay() + 6) % 7));
  return d;
};
const decaler = (date, jours) => {
  const d = new Date(date);
  d.setDate(d.getDate() + jours);
  return d;
};
const AUCUNE = [];
const reviver = (s) => ({ ...s, start: s.start ? new Date(s.start) : null, end: s.end ? new Date(s.end) : null });

/**
 * Séances, événements et examens d'une période ; sans réseau, la dernière copie enregistrée sur
 * le téléphone (horsLigne, avec son heure), ou une erreur s'il n'y en a pas.
 */
const lirePeriode = async (du, au, cle) => {
  try {
    const { seances, evenements, examens } = await chargerSeances(du, au);
    ecrireCache(cle, { seances, evenements, examens });
    return { cle, seances, evenements, examens, erreur: false, horsLigne: null };
  } catch {
    const cache = await lireCache(cle);
    if (!cache) return { cle, seances: [], evenements: [], examens: [], erreur: true, horsLigne: null };
    // Anciennes copies : la liste des séances seule
    const d = Array.isArray(cache.donnees) ? { seances: cache.donnees } : cache.donnees;
    return { cle, seances: (d.seances ?? []).map(reviver), evenements: d.evenements ?? [], examens: d.examens ?? [], erreur: false, horsLigne: cache.le };
  }
};

/** Première lettre en majuscule, le reste tel quel */
const majuscule = (texte) => texte.charAt(0).toUpperCase() + texte.slice(1);

/**
 * Semaine, à la manière d'un agenda d'étudiant : la liste des séances par jour, la grille horaire
 * de la semaine, ou le mois en calendrier. Toucher une séance ouvre son détail (report : date et
 * heure d'origine puis les nouvelles). Vue choisie retenue sur l'appareil.
 * Étude du style (§ 5.3) : vues en pilule, flèches Lucide, état vide illustré.
 */
export default function Semaine() {
  const { couleurs } = useTheme();
  const styles = useStyles();
  const margeBas = useMargeOnglets();
  const { t, i18n } = useTranslation();
  const { date: dateDuLien } = useLocalSearchParams();
  const dateDemandee = /^\d{4}-\d{2}-\d{2}$/.test(String(dateDuLien ?? '')) ? new Date(`${dateDuLien}T12:00:00`) : null;
  const [vue, setVue] = useState('liste');
  const [lundi, setLundi] = useState(() => lundiDe(dateDemandee ?? maintenantEcole()));
  const [mois, setMois] = useState(() => new Date((dateDemandee ?? maintenantEcole()).getFullYear(), (dateDemandee ?? maintenantEcole()).getMonth(), 1));
  const [jourChoisi, setJourChoisi] = useState(() => toLocalISODate(dateDemandee ?? maintenantEcole()));

  // Une alerte de report touchée alors que l'écran est déjà ouvert : on va à la semaine de la nouvelle date
  const [dateTraitee, setDateTraitee] = useState(dateDuLien);
  if (dateDuLien !== dateTraitee) {
    setDateTraitee(dateDuLien);
    if (dateDemandee) {
      setLundi(lundiDe(dateDemandee));
      setMois(new Date(dateDemandee.getFullYear(), dateDemandee.getMonth(), 1));
      setJourChoisi(String(dateDuLien));
    }
  }
  const [fiche, setFiche] = useState(null);
  const [resultat, setResultat] = useState({ cle: null, seances: [], evenements: [], examens: [], erreur: false, horsLigne: null });
  const [rafraichit, setRafraichit] = useState(false);

  useEffect(() => {
    AsyncStorage.getItem(CLE_VUE)
      .then((v) => VUES.includes(v) && setVue(v))
      .catch(() => {});
  }, []);
  const choisirVue = (v) => {
    setVue(v);
    AsyncStorage.setItem(CLE_VUE, v).catch(() => {});
  };

  // Période lue : la semaine (liste, grille) ou les six semaines affichées du mois
  const parMois = vue === 'mois';
  const du = parMois ? debutGrilleMois(mois) : lundi;
  const au = parMois ? decaler(du, 41) : decaler(lundi, 5);
  const cle = parMois ? `mois.${toLocalISODate(mois)}` : `semaine.${toLocalISODate(lundi)}`;
  const aJour = resultat.cle === cle;
  // Tableau vide stable entre deux rendus (dépendance des mémos ci-dessous)
  const seances = aJour ? resultat.seances : AUCUNE;

  const charger = useCallback(
    () =>
      lirePeriode(du, au, cle).then((lu) => {
        setResultat(lu);
        setRafraichit(false);
      }),
    // du et au découlent de la clé
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [cle]
  );
  useEffect(() => {
    charger();
  }, [charger]);
  useRafraichissement(charger);

  const sections = useMemo(() => groupByDay(seances).map(({ date, items }) => ({ title: formatDayLabel(date, i18n.language), data: items })), [seances, i18n.language]);
  const langue = i18n.language === 'en' ? 'en-GB' : 'fr-FR';
  // Casse normale (UIX-10d) : seule la première lettre en majuscule (« Novembre 2026 », « Semaine du 16 novembre »)
  const libelle = majuscule(parMois
    ? mois.toLocaleDateString(langue, { month: 'long', year: 'numeric' })
    : t('board.weekTitle', { date: formatDayLabel(toLocalISODate(lundi), i18n.language, { weekday: undefined }) }));
  const actuel = parMois ? mois.getMonth() === maintenantEcole().getMonth() && mois.getFullYear() === maintenantEcole().getFullYear() : toLocalISODate(lundi) === toLocalISODate(lundiDe(maintenantEcole()));

  const avancer = (sens) => {
    if (parMois) {
      const suivant = new Date(mois.getFullYear(), mois.getMonth() + sens, 1);
      setMois(suivant);
      setJourChoisi(toLocalISODate(suivant));
    } else setLundi((l) => decaler(l, 7 * sens));
  };
  const revenir = () => {
    setLundi(lundiDe(maintenantEcole()));
    setMois(new Date(maintenantEcole().getFullYear(), maintenantEcole().getMonth(), 1));
    setJourChoisi(toLocalISODate(maintenantEcole()));
  };

  const rafraichissement = <RefreshControl refreshing={rafraichit} onRefresh={() => { setRafraichit(true); charger(); }} tintColor={couleurs.lettre} colors={[couleurs.cadre]} />;
  const vide = aJour ? (resultat.erreur ? <Message>{t('app.tableau.erreur')}</Message> : <EtatVide titre={t('app.semaine.vide')} />) : null;

  return (
    <Ecran titre={t('app.onglets.semaine')}>
      {/* Vue : liste, semaine en grille, mois */}
      <Choix role="tab" style={styles.vues} valeur={vue} changer={choisirVue} options={VUES.map((v) => ({ valeur: v, libelle: t(`app.semaine.vues.${v}`), icone: v }))} />

      {aJour && resultat.horsLigne ? (
        <Text style={styles.horsLigne}>{t('app.semaine.horsLigne', { heure: new Date(resultat.horsLigne).toLocaleString(i18n.language === 'en' ? 'en-GB' : 'fr-FR', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }) })}</Text>
      ) : null}

      <View style={styles.navigation}>
        <Pressable onPress={() => avancer(-1)} style={styles.fleche} accessibilityRole="button" accessibilityLabel={t(parMois ? 'app.semaine.moisPrecedent' : 'app.semaine.precedente')}>
          <Icone nom="precedent" taille={26} />
        </Pressable>
        <Text style={styles.libelleTexte} accessibilityRole="header" numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.8}>{libelle}</Text>
        {!actuel ? (
          <Bouton titre={t('app.semaine.aujourdhui')} onPress={revenir} variante="secondaire" compact />
        ) : null}
        <Pressable onPress={() => avancer(1)} style={styles.fleche} accessibilityRole="button" accessibilityLabel={t(parMois ? 'app.semaine.moisSuivant' : 'app.semaine.suivante')}>
          <Icone nom="suivant" taille={26} />
        </Pressable>
      </View>

      {vue === 'liste' ? (
        <SectionList
          sections={sections}
          keyExtractor={(s) => String(s.id)}
          renderItem={({ item }) => <CarteSeance seance={item} onPress={() => setFiche(item)} />}
          renderSectionHeader={({ section }) => <Text style={styles.jour}>{section.title}</Text>}
          stickySectionHeadersEnabled
          contentContainerStyle={{ paddingBottom: margeBas }}
          scrollIndicatorInsets={{ bottom: margeBas }}
          refreshControl={rafraichissement}
          ListEmptyComponent={vide}
        />
      ) : null}
      {vue === 'grille' ? <GrilleSemaine lundi={lundi} seances={seances} onSeance={setFiche} /> : null}
      {vue === 'mois' ? (
        <ScrollView refreshControl={rafraichissement} contentContainerStyle={{ paddingBottom: margeBas }} scrollIndicatorInsets={{ bottom: margeBas }}>
          {aJour && resultat.erreur ? (
            vide
          ) : (
            <VueMois mois={mois} chargement={!aJour} seances={seances} evenements={aJour ? resultat.evenements : AUCUNE} examens={aJour ? resultat.examens : AUCUNE} jourChoisi={jourChoisi} choisir={setJourChoisi} onSeance={setFiche} />
          )}
        </ScrollView>
      ) : null}

      <FicheSeance seance={fiche} fermer={() => setFiche(null)} />
    </Ecran>
  );
}

const useStyles = creerStyles((t) => ({
  horsLigne: { marginHorizontal: t.espaces.base, marginTop: t.espaces.moyen, paddingVertical: t.espaces.petit, paddingHorizontal: t.espaces.moyen, borderRadius: t.rayons.md, backgroundColor: t.couleurs.cellule, color: t.couleurs.lettreAttenuee, fontFamily: t.polices.texte, fontSize: t.texte.petit },
  vues: { marginHorizontal: t.espaces.base, marginTop: t.espaces.moyen },
  navigation: { flexDirection: 'row', alignItems: 'center', gap: t.espaces.mini, marginTop: t.espaces.mini },
  fleche: { width: CIBLE_TACTILE + 4, height: CIBLE_TACTILE + 4, alignItems: 'center', justifyContent: 'center' },
  libelleTexte: { flex: 1, textAlign: 'center', color: t.couleurs.lettre, fontFamily: t.polices.panneauGras, fontSize: t.texte.intertitre, letterSpacing: espace(t, 0.8) },
  jour: { backgroundColor: t.couleurs.fond, color: t.couleurs.lettre, fontFamily: t.polices.panneauGras, fontSize: t.texte.intertitre, textTransform: t.capitales, letterSpacing: espace(t, 1.2), paddingHorizontal: t.espaces.base, paddingTop: t.espaces.large, paddingBottom: t.espaces.petit },
}));
