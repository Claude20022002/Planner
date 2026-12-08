import { useCallback, useEffect, useState } from 'react';
import { ActivityIndicator, Alert, FlatList, Pressable, Text, View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Ecran, { Message } from '../../board/Ecran';
import SqueletteListe from '../../board/Squelette';
import useAttente from '../../hooks/useAttente';
import LigneEtudiant from '../../appel/LigneEtudiant';
import { compter, raisonDuRefus } from '../../appel/statuts';
import { chargerAppel, fermerAppel, marquerEtudiant, ouvrirAppel } from '../../api/donnees';
import { CIBLE_TACTILE, creerStyles, espace, useTheme } from '../../theme';

const heureDe = (iso, langue) => (iso ? new Date(iso).toLocaleTimeString(langue === 'en' ? 'en-GB' : 'fr-FR', { hour: '2-digit', minute: '2-digit' }) : '');
const jourDe = (iso, langue) =>
  iso ? new Date(`${String(iso).slice(0, 10)}T12:00:00`).toLocaleDateString(langue === 'en' ? 'en-GB' : 'fr-FR', { weekday: 'long', day: 'numeric', month: 'long' }) : '';

/**
 * Appel d'une séance (MOB-02, PR B) : la liste des attendus, l'ouverture puis la fermeture de l'appel,
 * et une marque par étudiant (présent, retard, absent), réversible. En ligne seulement : les noms ne
 * quittent pas la mémoire de l'écran, rien ne s'écrit sur le téléphone. Une marque refusée reprend son
 * état d'avant avec sa raison (RI-31, RI-32, RI-36).
 */
export default function AppelSeance() {
  const { id } = useLocalSearchParams();
  const { t, i18n } = useTranslation();
  const router = useRouter();
  const { couleurs } = useTheme();
  const styles = useStyles();
  const margeBas = useSafeAreaInsets().bottom;
  const [donnees, setDonnees] = useState(null);
  const [chargement, setChargement] = useState(true);
  const [erreur, setErreur] = useState(null);
  const [refus, setRefus] = useState(null);
  const [action, setAction] = useState(false);
  const [enAttente, setEnAttente] = useState(null);
  // Squelette de la forme des lignes d'appel quand le chargement dépasse 1 s (RI-35)
  const attente = useAttente(chargement);

  const charger = useCallback(
    () =>
      chargerAppel(id).then(
        (liste) => {
          setDonnees(liste);
          setErreur(null);
          setChargement(false);
        },
        (e) => {
          setDonnees(null);
          setErreur(raisonDuRefus(e));
          setChargement(false);
        }
      ),
    [id]
  );

  const idValide = /^\d{1,10}$/.test(String(id ?? ''));
  useEffect(() => {
    if (idValide) charger();
  }, [idValide, charger]);

  const reessayer = () => {
    setChargement(true);
    setErreur(null);
    charger();
  };

  // Une marque s'affiche tout de suite, puis se confirme ; un refus la remet dans son état d'avant
  const changer = async (idUser, statut) => {
    const avant = donnees?.etudiants.find((e) => e.id_user === idUser)?.statut ?? 'absent';
    const poser = (valeur) =>
      setDonnees((d) => ({ ...d, etudiants: (d?.etudiants ?? []).map((e) => (e.id_user === idUser ? { ...e, statut: valeur, present: valeur !== 'absent' } : e)) }));
    setRefus(null);
    setEnAttente(idUser);
    poser(statut);
    try {
      await marquerEtudiant(id, idUser, statut);
    } catch (e) {
      poser(avant);
      setRefus(raisonDuRefus(e));
    } finally {
      setEnAttente(null);
    }
  };

  const ouvrir = async () => {
    setAction(true);
    setRefus(null);
    try {
      await ouvrirAppel(id);
      await charger();
    } catch (e) {
      setRefus(raisonDuRefus(e));
    } finally {
      setAction(false);
    }
  };

  const fermer = () =>
    Alert.alert(t('app.enseignant.appel.fermerTitre'), t('app.enseignant.appel.fermerTexte'), [
      { text: t('app.enseignant.appel.continuer'), style: 'cancel' },
      {
        text: t('app.enseignant.appel.fermer'),
        onPress: async () => {
          setAction(true);
          setRefus(null);
          try {
            await fermerAppel(id);
            await charger();
          } catch (e) {
            setRefus(raisonDuRefus(e));
          } finally {
            setAction(false);
          }
        },
      },
    ]);

  const retour = (
    <Pressable onPress={() => (router.canGoBack() ? router.back() : router.replace('/'))} style={styles.icone} accessibilityRole="button" accessibilityLabel={t('app.commun.retour')}>
      <MaterialCommunityIcons name="arrow-left" size={24} color={couleurs.surCadre} />
    </Pressable>
  );

  const s = donnees?.seance;
  const ouvert = Boolean(donnees?.appel?.ouvert);
  const comptes = compter(donnees?.etudiants ?? []);
  const raison = refus ? t(`app.enseignant.appel.refus.${refus}`) : null;

  const entete = (
    <View>
      {s ? (
        <View style={styles.entete}>
          <Text style={styles.titre} accessibilityRole="header">
            {s.cours}
          </Text>
          <Text style={styles.detail}>
            {[jourDe(s.date, i18n.language), `${s.heure_debut}–${s.heure_fin}`, s.salle, s.groupe].filter(Boolean).join(' · ')}
          </Text>
        </View>
      ) : null}
      {raison ? (
        <View style={styles.bandeau} accessibilityRole="alert">
          <Text style={styles.bandeauTexte}>{raison}</Text>
        </View>
      ) : null}
      {donnees ? (
        <View style={styles.compteur}>
          <Text style={styles.compteurTexte}>
            {t('app.enseignant.appel.compteur', { presents: comptes.presents, attendus: comptes.attendus })}
            {comptes.retards ? ` · ${t('app.enseignant.appel.retards', { count: comptes.retards })}` : ''}
          </Text>
          <Text style={styles.etat}>
            {ouvert
              ? t('app.enseignant.appel.ouvertA', { heure: heureDe(donnees.appel.ouvert_le, i18n.language) })
              : donnees.appel?.ferme_le
                ? t('app.enseignant.appel.fermeA', { heure: heureDe(donnees.appel.ferme_le, i18n.language) })
                : t('app.enseignant.appel.pasOuvert')}
          </Text>
        </View>
      ) : null}
    </View>
  );

  return (
    <Ecran titre={t('app.enseignant.appel.titre')} droite={retour} espaces={false}>
      {!idValide ? <Message>{t('app.enseignant.appel.refus.introuvable')}</Message> : null}
      {idValide && attente ? <SqueletteListe lignes={6} forme="eleve" /> : null}
      {idValide && !chargement && erreur ? (
        <View>
          <Message>{t(`app.enseignant.appel.refus.${erreur}`)}</Message>
          <Pressable onPress={reessayer} style={styles.reessayer} accessibilityRole="button">
            <Text style={styles.reessayerTexte}>{t('app.tableau.reessayer')}</Text>
          </Pressable>
        </View>
      ) : null}
      {donnees && !donnees.etudiants?.length ? <Message>{t('app.enseignant.appel.aucunEtudiant')}</Message> : null}
      {donnees && donnees.etudiants?.length ? (
        <FlatList
          data={donnees.etudiants}
          keyExtractor={(e) => String(e.id_user)}
          ListHeaderComponent={entete}
          renderItem={({ item }) => (
            <LigneEtudiant etudiant={item} changer={(statut) => changer(item.id_user, statut)} enAttente={enAttente === item.id_user} desactive={action} />
          )}
        />
      ) : null}
      {donnees && donnees.etudiants?.length ? (
        <View style={[styles.pied, { paddingBottom: margeBas + 12 }]}>
          <Pressable
            onPress={ouvert ? fermer : ouvrir}
            disabled={action}
            style={[styles.bouton, action && styles.boutonOccupe]}
            accessibilityRole="button"
            accessibilityState={{ busy: action, disabled: action }}
          >
            {/* L'attente se dit dans le bouton, dans la place fixe de l'icône : le libellé ne bouge pas */}
            <View style={styles.iconeBouton}>
              {action ? (
                <ActivityIndicator size="small" color={couleurs.surAccent} />
              ) : (
                <MaterialCommunityIcons name={ouvert ? 'lock-outline' : 'account-check-outline'} size={22} color={couleurs.surAccent} />
              )}
            </View>
            <Text style={styles.boutonTexte}>{t(ouvert ? 'app.enseignant.appel.fermer' : 'app.enseignant.appel.ouvrir')}</Text>
          </Pressable>
        </View>
      ) : null}
    </Ecran>
  );
}

const useStyles = creerStyles((t) => ({
  icone: { width: CIBLE_TACTILE, height: CIBLE_TACTILE, alignItems: 'center', justifyContent: 'center' },
  entete: { paddingHorizontal: 16, paddingTop: 16, gap: 4 },
  titre: { color: t.couleurs.lettre, fontFamily: t.polices.panneauGras, fontSize: 22, textTransform: t.capitales, letterSpacing: espace(t, 0.6) },
  detail: { color: t.couleurs.lettreAttenuee, fontFamily: t.polices.texte, fontSize: 14 },
  bandeau: { marginHorizontal: 16, marginTop: 12, padding: 12, borderLeftWidth: 4, borderLeftColor: t.couleurs.reporte, borderRadius: t.rayons.sm, backgroundColor: t.couleurs.cellule },
  bandeauTexte: { color: t.couleurs.lettre, fontFamily: t.polices.texte, fontSize: 14, lineHeight: 20 },
  compteur: { paddingHorizontal: 16, paddingTop: 14, paddingBottom: 8, gap: 2 },
  compteurTexte: { color: t.couleurs.lettre, fontFamily: t.polices.panneauGras, fontSize: 16, fontVariant: ['tabular-nums'] },
  etat: { color: t.couleurs.lettreAttenuee, fontFamily: t.polices.texte, fontSize: 13 },
  reessayer: { marginHorizontal: 16, minHeight: CIBLE_TACTILE, justifyContent: 'center' },
  reessayerTexte: { color: t.couleurs.lettre, fontFamily: t.polices.texteGras, fontSize: 15, textDecorationLine: 'underline' },
  pied: { paddingHorizontal: 16, paddingTop: 10, borderTopWidth: 1, borderTopColor: t.couleurs.filet, backgroundColor: t.couleurs.fond },
  bouton: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, minHeight: CIBLE_TACTILE + 4, borderRadius: t.rayons.sm, backgroundColor: t.couleurs.accent },
  iconeBouton: { width: 22, alignItems: 'center', justifyContent: 'center' },
  boutonOccupe: { opacity: 0.7 },
  boutonTexte: { color: t.couleurs.surAccent, fontFamily: t.polices.panneauGras, fontSize: 16, textTransform: t.capitales, letterSpacing: espace(t, 1) },
}));
