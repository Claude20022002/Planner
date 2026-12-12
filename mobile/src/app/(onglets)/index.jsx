import { useMemo, useState } from 'react';
import { RefreshControl, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTranslation } from 'react-i18next';
import Bell from 'lucide-react-native/icons/bell';
import ScanLine from 'lucide-react-native/icons/scan-line';
import { aujourdhui as aujourdhuiEcole } from '../../../../shared/dates.js';
import { formatDayLabel, toLocalISODate } from '../../../../shared/session.js';
import { useAuth } from '../../auth/AuthContext';
import '../../a/textes';
import AjoutCalendrier from '../../a/AjoutCalendrier';
import BandeJours from '../../a/BandeJours';
import CarteMoment from '../../a/CarteMoment';
import { Echec, Fraicheur, Squelette } from '../../a/Etats';
import FilJour from '../../a/FilJour';
import { changerDeSemaine, decalerJours } from '../../a/jours';
import { momentEtudiant } from '../../a/moment';
import Pilule from '../../a/Pilule';
import { ESPACE, useStyleA } from '../../a/style';
import useMaintenant from '../../a/useMaintenant';
import useGlisseJours from '../../a/glisse';

/**
 * Maintenant, l'onglet d'ouverture de la version A (plan mob-version-a.md, § 4.2) : en tête le jour
 * et son mois, les boutons texte « Scanner » et « Nouveautés », leur nombre dans une pastille
 * d'accent ; puis la carte du moment (aujourd'hui seulement), la bande des sept jours et le fil du
 * jour choisi. Sans réseau, la copie gardée sur le téléphone, avec son ancienneté. Côté étudiant pour l'instant : l'enseignant suit le lot 2 du socle.
 * Toucher une séance ouvre son cours (supports) en attendant la page de la séance. Une alerte de
 * report ouvre Maintenant sur le jour de la nouvelle date (« /?date=AAAA-MM-JJ », alertes/liens.js).
 */

const JOUR_ISO = /^\d{4}-\d{2}-\d{2}$/;
const majuscule = (texte) => texte.charAt(0).toUpperCase() + texte.slice(1);

export default function Maintenant() {
  const { t, i18n } = useTranslation();
  const router = useRouter();
  const { utilisateur } = useAuth();
  const { palette, textes } = useStyleA();
  const marges = useSafeAreaInsets();
  const { date } = useLocalSearchParams();
  const [choisi, setChoisi] = useState(() => (JOUR_ISO.test(date ?? '') ? date : aujourdhuiEcole()));
  // Une alerte touchée pendant que l'onglet est ouvert : le jour de son lien (ajusté au rendu, sans effet)
  const [dateLue, setDateLue] = useState(date);
  if (date !== dateLue) {
    setDateLue(date);
    if (JOUR_ISO.test(date ?? '')) setChoisi(date);
  }
  const { donnees, aJour, etat, maintenant, recharger, rafraichir } = useMaintenant(utilisateur, choisi);
  const jour = toLocalISODate(maintenant);

  const moment = useMemo(
    () => momentEtudiant({ seances: donnees.seances, devoirs: donnees.devoirs, nouveautes: donnees.nouveautes, maintenant, instant: new Date() }),
    [donnees, maintenant]
  );

  // Jours de la semaine affichée qui ont un cours qui a lieu (A11) ; null tant qu'elle n'est pas lue
  const joursAvecCours = useMemo(
    () => (aJour ? new Set(donnees.seances.filter((s) => !['annule', 'a_reprogrammer'].includes(s.status)).map((s) => s.date)) : null),
    [aJour, donnees]
  );

  // Glissé sur le fil : le jour suivant ou précédent (A14) ; les boutons restent (RI-40)
  const glisse = useGlisseJours(setChoisi);

  const ouvrirSeance = (s) => {
    // La page du cours, jusqu'à la page d'une séance (seance/[id], étape 5)
    if (s.courseCode) router.push({ pathname: '/cours/[classe]', params: { classe: s.courseCode, nom: s.course } });
  };
  const actions = {
    scanner: () => router.push('/scanner'),
    seance: ouvrirSeance,
    devoir: (d) => router.push({ pathname: '/devoir/[id]', params: { id: d.id } }),
    nouveautes: () => router.push('/alertes'),
    jour: setChoisi,
  };

  const nombre = donnees.nouveautes.length;
  // Le jour avec son mois : « Jeudi 10 décembre » (A17)
  const titreJour = majuscule(formatDayLabel(choisi, i18n.language));

  return (
    <View style={[styles.ecran, { backgroundColor: palette.fond }]}>
      <ScrollView
        contentContainerStyle={[styles.contenu, { paddingTop: marges.top + ESPACE.s }]}
        refreshControl={<RefreshControl refreshing={etat.rafraichit} onRefresh={rafraichir} tintColor={palette.accent} colors={[palette.accent]} />}
      >
        <View style={styles.entete}>
          <Text style={[textes.titre, styles.titre]} accessibilityRole="header">
            {titreJour}
          </Text>
          <View style={styles.boutons}>
            <Pilule variante="texte" icone={ScanLine} libelle={t('a.entete.scanner')} onPress={actions.scanner} />
            <Pilule
              variante="texte"
              icone={Bell}
              libelle={t('a.entete.nouveautes')}
              pastille={nombre || null}
              accessibilityLabel={nombre ? t('a.entete.nouveautesNombre', { count: nombre }) : t('a.entete.nouveautes')}
              onPress={actions.nouveautes}
            />
          </View>
        </View>

        <Fraicheur le={etat.le} horsLigne={etat.horsLigne} />
        {etat.erreur && !aJour ? <Echec reessayer={() => recharger()} /> : null}

        {aJour && choisi === jour ? <CarteMoment moment={moment} actions={actions} /> : null}

        <BandeJours choisi={choisi} aujourdhui={jour} joursAvecCours={joursAvecCours} onChoisir={setChoisi} onSemaine={(sens) => setChoisi(changerDeSemaine(choisi, sens, jour))} />
        {/* A28 : l'agenda dans le calendrier du téléphone, depuis Maintenant */}
        <AjoutCalendrier />

        {aJour ? (
          // Remonté à chaque jour affiché : le fil y entre en cascade (A23)
          <View key={choisi} {...glisse.panHandlers}>
            <FilJour
              date={choisi}
              seances={donnees.seances}
              examens={donnees.examens}
              evenements={donnees.evenements}
              maintenant={maintenant}
              onSeance={ouvrirSeance}
              onJourSuivant={() => setChoisi(decalerJours(choisi, 1))}
            />
          </View>
        ) : etat.erreur ? null : (
          <Squelette />
        )}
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
  entete: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', columnGap: ESPACE.s },
  titre: { flexShrink: 1 },
  boutons: { flexDirection: 'row', flexWrap: 'wrap' },
});
