import { useCallback, useEffect, useState } from 'react';
import { FlatList, Pressable, RefreshControl, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Ecran, { Message } from '../../../board/Ecran';
import { useAuth } from '../../../auth/AuthContext';
import useRafraichissement from '../../../hooks/useRafraichissement';
import { envoyer, preparations, synchroniser } from '../../../appel/horsLigne/file';
import { preparationExpiree } from '../../../appel/horsLigne/regles';
import { CIBLE_TACTILE, creerStyles, espace, useTheme } from '../../../theme';

const heureDe = (valeur, langue) =>
  valeur
    ? new Date(Number(valeur)).toLocaleString(langue === 'en' ? 'en-GB' : 'fr-FR', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })
    : '';

const jourDe = (iso, langue) =>
  iso ? new Date(`${String(iso).slice(0, 10)}T12:00:00`).toLocaleDateString(langue === 'en' ? 'en-GB' : 'fr-FR', { weekday: 'long', day: 'numeric', month: 'long' }) : '';

// Une préparation qui ne s'ouvre pas se dit : coffre absent (version sans SQLCipher) ou échec de lecture
const etatCoffre = (erreur) =>
  /COFFRE_NON_CHIFFRE|CLE_INVALIDE/.test(String(erreur?.message)) ? 'indisponible' : 'echec';

/**
 * Appels hors ligne (MOB-08) : les séances préparées sur cet appareil, leur état, et l'envoi de celles
 * qui attendent le réseau. Rien de nominatif n'est lisible ici : c'est l'écran de la séance qui montre
 * les noms, et seulement tant que le brouillon n'est pas envoyé.
 */
export default function AppelsHorsLigne() {
  const { t, i18n } = useTranslation();
  const router = useRouter();
  const { couleurs } = useTheme();
  const styles = useStyles();
  const margeBas = useSafeAreaInsets().bottom;
  const { utilisateur } = useAuth();
  const compte = utilisateur?.id_user;
  const [lignes, setLignes] = useState(null);
  const [erreur, setErreur] = useState(null);
  const [annonce, setAnnonce] = useState(false);
  const [rafraichit, setRafraichit] = useState(false);
  const [envoi, setEnvoi] = useState(null);

  // Envoyer d'abord ce qui attend (le retour du réseau est le signal), puis relire la liste
  const charger = useCallback(
    ({ silencieux = false } = {}) =>
      (compte
        ? synchroniser(compte)
            .catch(() => [])
            .then((issues) => preparations(compte).then((fraiches) => ({ issues, fraiches })))
        : Promise.resolve(null)
      ).then(
        (lu) => {
          if (!lu) return;
          setLignes(lu.fraiches);
          setErreur(null);
          if (lu.issues.some((i) => i.etat === 'envoye')) setAnnonce(true);
        },
        (e) => {
          setErreur(etatCoffre(e));
          if (!silencieux) setLignes([]);
        }
      ).finally(() => setRafraichit(false)),
    [compte]
  );

  useEffect(() => {
    charger();
  }, [charger]);
  useRafraichissement(charger);

  const relancer = async (ligne) => {
    setEnvoi(ligne.id);
    setAnnonce(false);
    try {
      await envoyer(ligne);
      charger({ silencieux: true });
    } finally {
      setEnvoi(null);
    }
  };

  const retour = (
    <Pressable onPress={() => (router.canGoBack() ? router.back() : router.replace('/'))} style={styles.icone} accessibilityRole="button" accessibilityLabel={t('app.commun.retour')}>
      <MaterialCommunityIcons name="arrow-left" size={24} color={couleurs.surCadre} />
    </Pressable>
  );

  const couleurDe = (etat) => (etat === 'envoye' ? couleurs.enCours : etat === 'refuse' ? couleurs.annule : etat === 'attente' ? couleurs.reporte : couleurs.lettreAttenuee);

  const ligneDe = ({ item }) => {
    const s = item.seance ?? {};
    const expiree = preparationExpiree(item.expire_le);
    const echeance = heureDe(item.expire_le, i18n.language);
    const dernier = heureDe(item.modifie_le, i18n.language);
    return (
      <Pressable
        onPress={() => router.push(`/appel/horsLigne/${item.id}`)}
        style={styles.ligne}
        accessibilityRole="button"
        accessibilityLabel={`${s.cours ?? ''}, ${t(`app.enseignant.horsLigne.etats.${item.etat}`)}`}
      >
        <View style={styles.texte}>
          <Text style={styles.titre} numberOfLines={1}>
            {s.cours ?? t('app.enseignant.horsLigne.titre')}
          </Text>
          <Text style={styles.detail}>{[jourDe(s.date, i18n.language), s.heure_debut && s.heure_fin ? `${s.heure_debut}–${s.heure_fin}` : null, s.salle, s.groupe].filter(Boolean).join(' · ')}</Text>
          <Text style={[styles.etat, { color: couleurDe(item.etat) }]}>{t(`app.enseignant.horsLigne.etats.${item.etat}`)}</Text>
          {item.etat === 'brouillon' && dernier ? <Text style={styles.detail}>{t('app.enseignant.horsLigne.dernierChoix', { heure: dernier })}</Text> : null}
          {item.etat === 'envoye' && item.recu_le ? <Text style={styles.detail}>{t('app.enseignant.horsLigne.envoyeA', { heure: heureDe(item.recu_le, i18n.language) })}</Text> : null}
          {item.etat === 'refuse' ? <Text style={styles.detail}>{t(`app.enseignant.horsLigne.codes.${item.code ?? 'REFUS'}`)}</Text> : null}
          {expiree && item.etat !== 'refuse' ? <Text style={styles.detail}>{t('app.enseignant.horsLigne.expire')}</Text> : null}
          {item.etat === 'attente' && echeance ? <Text style={styles.detail}>{t('app.enseignant.horsLigne.echeanceA', { quand: echeance })}</Text> : null}
        </View>
        {item.etat === 'attente' ? (
          <Pressable
            onPress={() => relancer(item)}
            disabled={envoi === item.id}
            style={[styles.envoyer, envoi === item.id && styles.occupe]}
            accessibilityRole="button"
            accessibilityLabel={t('app.enseignant.horsLigne.envoyer')}
          >
            <MaterialCommunityIcons name="cloud-upload-outline" size={22} color={couleurs.surAccent} />
          </Pressable>
        ) : (
          <MaterialCommunityIcons name="chevron-right" size={22} color={couleurs.lettreAttenuee} />
        )}
      </Pressable>
    );
  };

  return (
    <Ecran titre={t('app.enseignant.horsLigne.titre')} droite={retour} espaces={false}>
      {annonce ? (
        <View style={styles.bandeau} accessibilityRole="alert">
          <Text style={styles.bandeauTexte}>{t('app.enseignant.horsLigne.envoyeTexte')}</Text>
        </View>
      ) : null}
      {erreur ? <Message>{t(`app.enseignant.horsLigne.${erreur}`)}</Message> : null}
      {!erreur && lignes === null ? <Message discret>{t('app.commun.chargement')}</Message> : null}
      {!erreur && lignes?.length === 0 ? <Message>{t('app.enseignant.horsLigne.vide')}</Message> : null}
      {lignes?.length ? (
        <FlatList
          data={lignes}
          keyExtractor={(item) => String(item.id)}
          renderItem={ligneDe}
          contentContainerStyle={{ paddingBottom: margeBas }}
          refreshControl={
            <RefreshControl
              refreshing={rafraichit}
              onRefresh={() => {
                setRafraichit(true);
                charger();
              }}
              tintColor={couleurs.lettre}
              colors={[couleurs.cadre]}
            />
          }
        />
      ) : null}
    </Ecran>
  );
}

const useStyles = creerStyles((t) => ({
  icone: { width: CIBLE_TACTILE, height: CIBLE_TACTILE, alignItems: 'center', justifyContent: 'center' },
  bandeau: { margin: 16, marginBottom: 0, padding: 12, borderLeftWidth: 4, borderLeftColor: t.couleurs.enCours, borderRadius: t.rayons.sm, backgroundColor: t.couleurs.cellule },
  bandeauTexte: { color: t.couleurs.lettre, fontFamily: t.polices.texte, fontSize: 14, lineHeight: 20 },
  ligne: { flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 72, paddingLeft: 16, paddingRight: 12, paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: t.couleurs.filet },
  texte: { flex: 1, gap: 2 },
  titre: { color: t.couleurs.lettre, fontFamily: t.polices.texteGras, fontSize: 16 },
  detail: { color: t.couleurs.lettreAttenuee, fontFamily: t.polices.texte, fontSize: 13, lineHeight: 18 },
  etat: { fontFamily: t.polices.panneauGras, fontSize: 12, textTransform: t.capitales, letterSpacing: espace(t, 0.8) },
  envoyer: { width: CIBLE_TACTILE, height: CIBLE_TACTILE, alignItems: 'center', justifyContent: 'center', borderRadius: t.rayons.sm, backgroundColor: t.couleurs.accent },
  occupe: { opacity: 0.6 },
}));
