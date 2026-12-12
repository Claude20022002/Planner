import { useMemo, useState } from 'react';
import { I18nManager, RefreshControl, ScrollView, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTranslation } from 'react-i18next';
import ChevronLeft from 'lucide-react-native/icons/chevron-left';
import ChevronRight from 'lucide-react-native/icons/chevron-right';
import { aujourdhui } from '../../../../shared/dates.js';
import { formatDayLabel } from '../../../../shared/session.js';
import '../../a/textes';
import Carte from '../../a/Carte';
import { SEUIL_RECHERCHE, filtrerCours, listeCours } from '../../a/cours';
import { parametreDuCours } from '../../a/pageCours';
import { Echec, Fraicheur, Squelette, Vide } from '../../a/Etats';
import { fondCours } from '../../a/couleurCours';
import Initiales, { initiales } from '../../a/Initiales';
import { useTheme } from '../../theme';
import Recherche from '../../a/Recherche';
import { ESPACE, useStyleA, useTailleIcone } from '../../a/style';
import useMesCours from '../../a/useMesCours';

/**
 * Mes cours, deuxième onglet de la version A (plan mob-version-a.md, § 4.2 ; réponses de Whissy du
 * 10 déc.) : les cours de l'étudiant, celui qui vient le plus tôt d'abord, chacun avec sa prochaine
 * séance et le nombre de supports publiés. Un cours ouvre toujours sa page de A (cours/[classe],
 * décision du 12 déc.). Sans réseau, la copie gardée sur le téléphone, avec son heure. Côté
 * étudiant : l'enseignant suit le lot 2 du socle.
 * Chaque cours porte ses initiales dans un carré teinté de sa couleur (A24, A21), masqué quand le texte du
 * téléphone dépasse 150 % : le carré est décoratif, le nom passe avant ; au-delà de 8 cours, une
 * recherche par le nom, avec l'état « aucun résultat » (A26, RI-27).
 */

export default function MesCours() {
  const { t, i18n } = useTranslation();
  const router = useRouter();
  const { palette, textes } = useStyleA();
  const marges = useSafeAreaInsets();
  const taille = useTailleIcone();
  const { donnees, etat, recharger, rafraichir } = useMesCours();
  const Fleche = I18nManager.isRTL ? ChevronLeft : ChevronRight;
  const avecInitiales = useWindowDimensions().fontScale < 1.5;
  const theme = useTheme();

  const liste = useMemo(() => (donnees ? listeCours({ ...donnees, maintenant: new Date() }) : null), [donnees]);
  const [requete, setRequete] = useState('');
  const avecRecherche = !!liste && (liste.length > SEUIL_RECHERCHE || requete !== '');
  const trouves = useMemo(() => (liste && avecRecherche ? filtrerCours(liste, requete) : liste), [liste, avecRecherche, requete]);
  const jour = aujourdhui();

  const quand = (s) => {
    if (!s) return t('a.cours.aucuneSeance');
    const moment = s.date === jour ? t('a.cours.aujourdhui', { heure: s.startLabel }) : t('a.cours.jourHeure', { jour: formatDayLabel(s.date, i18n.language, { weekday: 'short', month: 'short' }), heure: s.startLabel });
    return t('a.cours.prochain', { quand: moment });
  };

  // Un cours ouvre toujours sa page de A, par sa classe ou par son code (question 18, 12 déc.)
  const ouvrir = (c) => router.push({ pathname: '/cours/[classe]', params: { classe: parametreDuCours(c), nom: c.nom } });

  let contenu;
  if (liste === null) contenu = etat.erreur ? <Echec message={t('a.cours.erreur')} reessayer={() => recharger()} /> : <Squelette />;
  else if (liste.length === 0) contenu = <Vide message={t('a.cours.vide')} action={t('a.cours.voirMaintenant')} onAction={() => router.navigate('/')} />;
  else if (trouves.length === 0) contenu = <Vide message={t('a.cours.aucunResultat', { requete: requete.trim() })} action={t('a.recherche.effacer')} onAction={() => setRequete('')} />;
  else
    contenu = trouves.map((c) => {
      const supports = typeof c.supports === 'number' ? t('a.cours.supports', { count: c.supports }) : null;
      return (
        <Carte key={c.code} onPress={() => ouvrir(c)} accessibilityLabel={[c.nom, quand(c.prochaine), supports].filter(Boolean).join(', ')}>
          <View style={styles.ligne}>
            {avecInitiales ? <Initiales texte={initiales(c.nom)} forme="carre" echelleMax={1.3} fond={fondCours(c.code, theme)} lettres={palette.texte} /> : null}
            <View style={styles.corps}>
              <Text style={textes.titreCarte}>{c.nom}</Text>
              <Text style={c.prochaine ? textes.texte : textes.attenue}>{quand(c.prochaine)}</Text>
              {supports ? <Text style={textes.petit}>{supports}</Text> : null}
            </View>
            <Fleche size={taille} color={palette.texteAttenue} />
          </View>
        </Carte>
      );
    });

  return (
    <View style={[styles.ecran, { backgroundColor: palette.fond }]}>
      <ScrollView
        contentContainerStyle={[styles.contenu, { paddingTop: marges.top + ESPACE.s }]}
        refreshControl={<RefreshControl refreshing={etat.rafraichit} onRefresh={rafraichir} tintColor={palette.accent} colors={[palette.accent]} />}
      >
        <Text style={textes.titre} accessibilityRole="header">
          {t('a.cours.titre')}
        </Text>
        <Fraicheur le={etat.le} horsLigne={etat.horsLigne} />
        {avecRecherche ? <Recherche valeur={requete} onChange={setRequete} libelle={t('a.cours.rechercher')} /> : null}
        {avecRecherche && requete.trim() && trouves.length ? (
          <Text style={textes.petit} accessibilityLiveRegion="polite">
            {t('a.cours.resultats', { count: trouves.length })}
          </Text>
        ) : null}
        {contenu}
      </ScrollView>
      {/* Sous l'heure et les icônes du téléphone, le fond de l'écran : le contenu ne passe pas dessous */}
      <View style={[styles.barreEtat, { height: marges.top, backgroundColor: palette.fond }]} />
    </View>
  );
}

const styles = StyleSheet.create({
  ecran: { flex: 1 },
  barreEtat: { position: 'absolute', top: 0, left: 0, right: 0 },
  contenu: { paddingHorizontal: ESPACE.m, paddingBottom: ESPACE.l, gap: ESPACE.m },
  ligne: { flexDirection: 'row', alignItems: 'center', gap: ESPACE.m },
  corps: { flex: 1, gap: ESPACE.xs },
});
