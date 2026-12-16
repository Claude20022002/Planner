import { useEffect, useRef, useState } from 'react';
import { ActivityIndicator, Image, Pressable, ScrollView, Text, View } from 'react-native';
import { Redirect, useLocalSearchParams, useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import Ecran from '../../board/Ecran';
import { CIBLE_TACTILE, creerStyles, useTheme } from '../../theme';
import { JUSTIFICATIFS_ACTIFS } from '../../../../shared/fonctions.js';
import { deposer } from '../../justificatifs/api';
import { ChoixRefuse, choisirPdf, choisirPhoto, effacerCopie, prendrePhoto } from '../../justificatifs/depot';
import { avisFichier, cleErreur, poidsLisible, seancesDeParam } from '../../justificatifs/regles';
import { PhotoTropLourde } from '../../stage/photo';

/** Dépôt d'un justificatif ; fonction éteinte : retour à l'accueil. */
export default function DeposerSiActif() {
  return JUSTIFICATIFS_ACTIFS ? <Deposer /> : <Redirect href="/" />;
}

/**
 * Dépôt du fichier pour les absences choisies (VSC-03a, lot 2) : une photo prise, une photo de la galerie
 * ou un PDF, son poids montré avant l'envoi, puis « Envoyer ». Après un refus ou une coupure, le fichier
 * choisi est gardé et l'étudiant relance d'un geste ; rien ne part en arrière-plan. La copie du fichier
 * dans le cache est effacée dès l'envoi, l'abandon ou la fermeture de l'écran.
 */
function Deposer() {
  const { t } = useTranslation();
  const router = useRouter();
  const { couleurs } = useTheme();
  const styles = useStyles();
  const params = useLocalSearchParams();
  const seances = seancesDeParam(params.seances);
  const [fichier, setFichier] = useState(null);
  const [erreur, setErreur] = useState(null);
  const [etape, setEtape] = useState(null);
  const courant = useRef(null);
  const unites = { ko: t('app.justificatifs.depot.kilo'), mo: t('app.justificatifs.depot.mega') };

  // Quitter l'écran efface la copie du fichier, quoi qu'il arrive
  useEffect(() => () => effacerCopie(courant.current?.uri), []);

  const garder = (nouveau) => {
    if (courant.current && courant.current.uri !== nouveau?.uri) effacerCopie(courant.current.uri);
    courant.current = nouveau;
    setFichier(nouveau);
    setErreur(nouveau ? avisFichier(nouveau) : null);
  };

  const choisir = (source) => async () => {
    if (etape) return;
    setErreur(null);
    setEtape('reduction');
    try {
      const choisi = await source();
      if (choisi) garder(choisi);
    } catch (e) {
      setErreur(e instanceof ChoixRefuse ? e.cle : e instanceof PhotoTropLourde ? 'tropLourd' : 'echec');
    } finally {
      setEtape(null);
    }
  };

  const envoyer = async () => {
    if (!fichier || avisFichier(fichier) || etape) return;
    setErreur(null);
    setEtape('envoi');
    try {
      await deposer(seances, fichier);
      effacerCopie(fichier.uri);
      courant.current = null;
      router.replace({ pathname: '/absences', params: { envoye: '1' } });
    } catch (e) {
      // Le fichier choisi reste : l'étudiant relance d'un geste (RI-32)
      setErreur(cleErreur(e));
      setEtape(null);
    }
  };

  if (!seances.length) return <Redirect href="/absences" />;

  const retour = (
    <Pressable onPress={() => router.back()} style={styles.icone} accessibilityRole="button" accessibilityLabel={t('app.justificatifs.retour')}>
      <MaterialCommunityIcons name="arrow-left" size={24} color={couleurs.surCadre} />
    </Pressable>
  );
  const occupe = Boolean(etape);
  // Seul un fichier qui ne peut pas partir (vide, trop lourd) éteint « Envoyer » ; une erreur d'envoi (réseau, refus,
  // lecture) ne l'éteint pas : un seul appui relance avec le même fichier (recette VSC-03a, D-2)
  const peutEnvoyer = Boolean(fichier) && !avisFichier(fichier) && !occupe;

  return (
    <Ecran titre={t('app.justificatifs.depot.titre')} droite={retour} espaces={false}>
      <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 40, gap: 12 }}>
        <Text style={styles.titre}>{t('app.justificatifs.depot.pourAbsences', { count: seances.length })}</Text>
        <Text style={styles.detail}>{t('app.justificatifs.depot.aide')}</Text>

        {[
          { cle: 'photo', icone: 'camera-outline', action: prendrePhoto },
          { cle: 'galerie', icone: 'image-outline', action: choisirPhoto },
          { cle: 'pdf', icone: 'file-pdf-box', action: choisirPdf },
        ].map(({ cle, icone, action }) => (
          <Pressable key={cle} onPress={choisir(action)} disabled={occupe} style={[styles.choix, occupe && { opacity: 0.5 }]} accessibilityRole="button" accessibilityState={{ disabled: occupe }}>
            <MaterialCommunityIcons name={icone} size={24} color={couleurs.accent} />
            <Text style={styles.choixTexte}>{t(`app.justificatifs.depot.${cle}`)}</Text>
          </Pressable>
        ))}

        {fichier && (
          <View style={styles.apercu}>
            {fichier.type.startsWith('image/') ? (
              <Image source={{ uri: fichier.uri }} style={styles.vignette} accessibilityIgnoresInvertColors />
            ) : (
              <MaterialCommunityIcons name="file-pdf-box" size={48} color={couleurs.lettreAttenuee} />
            )}
            <View style={{ flex: 1 }}>
              <Text style={styles.detail}>{t('app.justificatifs.depot.choisi', { poids: poidsLisible(fichier.octets, unites) })}</Text>
              <Pressable onPress={() => garder(null)} disabled={occupe} style={styles.secondaire} accessibilityRole="button">
                <Text style={styles.secondaireTexte}>{t('app.justificatifs.depot.enlever')}</Text>
              </Pressable>
            </View>
          </View>
        )}

        {erreur && <Text style={styles.erreur} accessibilityRole="alert">{t(`app.justificatifs.erreurs.${erreur}`)}</Text>}
        {etape && (
          <View style={styles.statut} accessibilityRole="progressbar">
            <ActivityIndicator color={couleurs.accent} />
            <Text style={styles.detail}>{t(`app.justificatifs.depot.${etape}`)}</Text>
          </View>
        )}

        <Pressable onPress={envoyer} disabled={!peutEnvoyer} style={[styles.bouton, !peutEnvoyer && { opacity: 0.4 }]} accessibilityRole="button" accessibilityState={{ disabled: !peutEnvoyer }}>
          <Text style={styles.boutonTexte}>{t('app.justificatifs.depot.envoyer')}</Text>
        </Pressable>
      </ScrollView>
    </Ecran>
  );
}

const useStyles = creerStyles((t) => ({
  icone: { width: CIBLE_TACTILE, height: CIBLE_TACTILE, alignItems: 'center', justifyContent: 'center' },
  titre: { color: t.couleurs.lettre, fontFamily: t.polices.panneauGras, fontSize: 18 },
  detail: { color: t.couleurs.lettreAttenuee, fontFamily: t.polices.texte, fontSize: 14, lineHeight: 20 },
  choix: { flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: CIBLE_TACTILE + 4, paddingHorizontal: 14, borderRadius: t.rayons.md, borderWidth: 1, borderColor: t.couleurs.filet },
  choixTexte: { color: t.couleurs.lettre, fontFamily: t.polices.texteGras, fontSize: 16 },
  apercu: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  vignette: { width: 72, height: 72, borderRadius: t.rayons.sm },
  statut: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  erreur: { color: t.couleurs.annule, fontFamily: t.polices.texteGras, fontSize: 14, lineHeight: 20 },
  bouton: { marginTop: 8, minHeight: CIBLE_TACTILE + 4, alignItems: 'center', justifyContent: 'center', borderRadius: t.rayons.md, backgroundColor: t.couleurs.accent },
  boutonTexte: { color: t.couleurs.surAccent, fontFamily: t.polices.panneauGras, fontSize: 16 },
  secondaire: { alignSelf: 'flex-start', minHeight: CIBLE_TACTILE, justifyContent: 'center', paddingHorizontal: 12 },
  secondaireTexte: { color: t.couleurs.accent, fontFamily: t.polices.texteGras, fontSize: 14 },
}));
