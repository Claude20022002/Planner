import { useState } from 'react';
import { RefreshControl, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTranslation } from 'react-i18next';
import Briefcase from 'lucide-react-native/icons/briefcase';
import Gamepad from 'lucide-react-native/icons/gamepad-2';
import Library from 'lucide-react-native/icons/library';
import LogOut from 'lucide-react-native/icons/log-out';
import Settings from 'lucide-react-native/icons/settings';
import { useAuth } from '../../auth/AuthContext';
import '../../a/textes';
import { annulerRappels } from '../../a/rappelsTelephone';
import CarteChiffre from '../../a/CarteChiffre';
import Confirmation from '../../a/Confirmation';
import { Echec, Fraicheur } from '../../a/Etats';
import { casseNormale } from '../../a/fil';
import Initiales, { initiales } from '../../a/Initiales';
import Ligne, { Groupe } from '../../a/Ligne';
import { ESPACE, useStyleA } from '../../a/style';
import useMoi from '../../a/useMoi';

/**
 * Moi, troisième onglet de la version A (plan mob-version-a.md, § 4.2) : en tête les initiales dans
 * un rond d'accent (A25), le nom et la classe (le niveau que rend le serveur) ; puis les cartes à
 * grand chiffre, nouveautés d'abord, puis notes (question 9) et documents gardés (question 10) ;
 * les absences attendent le lot 1 du socle. Puis Réglages, « À l'école » (question 13), et la
 * déconnexion en dernière ligne : elle efface les copies du téléphone, donc elle se confirme, en
 * nommant la conséquence, avec des boutons-verbes (RI-07).
 */
export default function Moi() {
  const { t } = useTranslation();
  const router = useRouter();
  const { utilisateur, deconnexion } = useAuth();
  const { palette, textes } = useStyleA();
  const marges = useSafeAreaInsets();
  const { donnees, documents, etat, recharger, rafraichir } = useMoi(utilisateur);
  // Casse normale (RI-26) : la base garde parfois le nom de famille en capitales
  const nom = casseNormale([utilisateur?.prenom, utilisateur?.nom].filter(Boolean).join(' '));
  const nouveautes = donnees?.nouveautes;
  const notes = donnees?.notes.length;

  const [confirmer, setConfirmer] = useState(false);

  return (
    <View style={[styles.ecran, { backgroundColor: palette.fond }]}>
      <ScrollView
        contentContainerStyle={[styles.contenu, { paddingTop: marges.top + ESPACE.m }]}
        refreshControl={<RefreshControl refreshing={etat.rafraichit} onRefresh={rafraichir} tintColor={palette.accent} colors={[palette.accent]} />}
      >
        <View style={styles.entete}>
          <Initiales texte={initiales(utilisateur?.prenom, utilisateur?.nom)} />
          <View style={styles.identite}>
            <Text style={textes.titre} accessibilityRole="header">
              {nom || t('a.moi.titre')}
            </Text>
            {utilisateur?.niveau ? <Text style={textes.attenue}>{utilisateur.niveau}</Text> : null}
          </View>
        </View>

        <Fraicheur le={etat.le} horsLigne={etat.horsLigne} />
        {etat.erreur && !donnees ? <Echec message={t('a.moi.erreur')} reessayer={() => recharger()} /> : null}

        <View style={styles.cartes}>
          <CarteChiffre
            valeur={nouveautes}
            libelle={t('a.moi.nouveautes', { count: nouveautes ?? 2 })}
            detail={t('a.moi.nouveautesDetail')}
            lecture={t('a.moi.nouveautesLecture', { count: nouveautes })}
            onPress={() => router.push('/alertes')}
          />
          <CarteChiffre
            valeur={notes}
            libelle={t('a.moi.notes', { count: notes ?? 2 })}
            detail={t('a.moi.notesDetail')}
            lecture={t('a.moi.notesLecture', { count: notes })}
            onPress={() => router.push('/moi/notes')}
          />
          <CarteChiffre
            valeur={documents}
            libelle={t('a.moi.documents', { count: documents ?? 2 })}
            detail={t('a.moi.documentsDetail')}
            lecture={t('a.moi.documentsLecture', { count: documents })}
            onPress={() => router.push('/bibliotheque')}
          />
        </View>

        <Ligne icone={Settings} libelle={t('a.moi.reglages')} detail={t('a.moi.reglagesDetail')} onPress={() => router.push('/moi/reglages')} />

        <Groupe titre={t('a.moi.aLEcole')}>
          <Ligne icone={Library} libelle={t('a.moi.bibliotheque')} detail={t('a.moi.bibliothequeDetail')} onPress={() => router.push('/bibliotheque')} />
          <Ligne icone={Briefcase} libelle={t('a.moi.stages')} onPress={() => router.push('/stage/offres')} />
          <Ligne icone={Gamepad} libelle={t('a.moi.activites')} detail={t('a.moi.activitesDetail')} onPress={() => router.push('/jeux')} />
        </Groupe>

        <Ligne icone={LogOut} libelle={t('a.moi.deconnexion')} onPress={() => setConfirmer(true)} />
      </ScrollView>
      <Confirmation
        visible={confirmer}
        titre={t('a.moi.deconnexionTitre')}
        texte={t('a.moi.deconnexionTexte')}
        agir={t('a.moi.deconnexion')}
        renoncer={t('a.moi.rester')}
        onAgir={() => {
          setConfirmer(false);
          // Les rappels de cours de ce compte ne sonnent plus après la déconnexion (A27)
          annulerRappels().catch(() => {});
          deconnexion();
        }}
        onRenoncer={() => setConfirmer(false)}
      />
      {/* Sous l'heure et les icônes du téléphone, le fond de l'écran : le contenu ne passe pas dessous */}
      <View style={[styles.barreEtat, { height: marges.top, backgroundColor: palette.fond }]} />
    </View>
  );
}

const styles = StyleSheet.create({
  ecran: { flex: 1 },
  barreEtat: { position: 'absolute', top: 0, left: 0, right: 0 },
  contenu: { paddingHorizontal: ESPACE.m, paddingBottom: ESPACE.l, gap: ESPACE.m },
  entete: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: ESPACE.m },
  identite: { flexShrink: 1, gap: ESPACE.xs / 2 },
  cartes: { flexDirection: 'row', flexWrap: 'wrap', gap: ESPACE.s },
});
