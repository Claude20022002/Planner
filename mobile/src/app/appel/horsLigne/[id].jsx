import { useCallback, useEffect, useState } from 'react';
import { Alert, FlatList, Pressable, Text, View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Ecran, { Message } from '../../../board/Ecran';
import LigneEtudiant from '../../../appel/LigneEtudiant';
import { useAuth } from '../../../auth/AuthContext';
import { abandonner, choisir, envoyer, preparer, preparation, rafraichir, terminer } from '../../../appel/horsLigne/file';
import { preparationExpiree, resumeChoix, statutChoisi } from '../../../appel/horsLigne/regles';
import { CIBLE_TACTILE, creerStyles, espace, useTheme } from '../../../theme';

const heureDe = (valeur, langue) =>
  valeur ? new Date(Number(valeur)).toLocaleTimeString(langue === 'en' ? 'en-GB' : 'fr-FR', { hour: '2-digit', minute: '2-digit' }) : '';

const jourDe = (iso, langue) =>
  iso ? new Date(`${String(iso).slice(0, 10)}T12:00:00`).toLocaleDateString(langue === 'en' ? 'en-GB' : 'fr-FR', { weekday: 'long', day: 'numeric', month: 'long' }) : '';

// Version de l'application sans SQLCipher, ou coffre illisible : la séance en ligne reste le recours
const etatCoffre = (erreur) => (/COFFRE_NON_CHIFFRE|CLE_INVALIDE/.test(String(erreur?.message)) ? 'indisponible' : 'echec');

// Ce que le serveur refuse au moment de préparer, dit avec les mots de l'enseignant
const raisonPreparation = (erreur) => {
  if (erreur?.code === 'RESEAU') return 'reseau';
  if (erreur?.code === 'LIMITE_PREPARATIONS') return 'limite';
  if (erreur?.statut === 403) return 'droit';
  if (erreur?.statut === 404) return 'introuvable';
  if (erreur?.statut === 409) return 'moment';
  return 'echec';
};

/**
 * Appel d'une séance hors ligne (MOB-08) : préparation avec du réseau, saisie sans réseau, envoi au
 * retour. Le brouillon vit dans le coffre chiffré ; l'écran ne fait qu'afficher ce que le coffre a
 * écrit, et chaque coche attend cette écriture avant de s'afficher.
 */
export default function AppelHorsLigne() {
  const { id } = useLocalSearchParams();
  const { t, i18n } = useTranslation();
  const router = useRouter();
  const { couleurs } = useTheme();
  const styles = useStyles();
  const margeBas = useSafeAreaInsets().bottom;
  const { utilisateur } = useAuth();
  const compte = utilisateur?.id_user;
  const cle = String(id ?? '');
  const idValide = /^\d{1,10}$/.test(cle);
  const [ligne, setLigne] = useState(null);
  const [lecture, setLecture] = useState('attente');
  const [erreur, setErreur] = useState(null);
  const [refus, setRefus] = useState(null);
  const [action, setAction] = useState(false);
  const [enAttente, setEnAttente] = useState(null);

  const relire = useCallback(() => {
    const locale = preparation(compte, cle);
    return locale.then((l) => {
      setLigne(l);
      return l;
    });
  }, [compte, cle]);

  // Première lecture : le coffre d'abord, puis la reprise en ligne du verrou d'horloge
  const charger = useCallback(
    () =>
      preparation(compte, cle).then(
        (locale) => {
          setLigne(locale);
          setLecture('fait');
          if (locale) rafraichir(compte, cle).catch(() => null);
        },
        (e) => {
          setErreur(etatCoffre(e));
          setLecture('fait');
        }
      ),
    [compte, cle]
  );

  useEffect(() => {
    if (idValide && compte) charger();
  }, [idValide, compte, charger]);

  const preparerSeance = async () => {
    setAction(true);
    setRefus(null);
    try {
      setLigne(await preparer(compte, cle));
    } catch (e) {
      setRefus(raisonPreparation(e));
    } finally {
      setAction(false);
    }
  };

  const cocher = async (idUser, statut) => {
    setRefus(null);
    setEnAttente(idUser);
    try {
      const resultat = await choisir(compte, cle, idUser, statut);
      if (resultat?.choisis) setLigne((l) => l && { ...l, choisis: resultat.choisis });
      else setRefus(resultat?.refus === 'HEURE_INCOHERENTE' ? 'heure' : 'echec');
    } catch {
      setRefus('echec');
    } finally {
      setEnAttente(null);
    }
  };

  const expedier = async (courante) => {
    setAction(true);
    setRefus(null);
    try {
      await envoyer(courante).catch(() => null);
      // Le refus ou l'attente est écrit dans le coffre : on relit, rien n'est décidé par l'écran
      await relire();
    } finally {
      setAction(false);
    }
  };

  const terminerSaisie = async () => {
    setAction(true);
    setRefus(null);
    try {
      const resultat = await terminer(compte, cle);
      if (resultat?.manquants) {
        Alert.alert(t('app.enseignant.horsLigne.manquantsTitre'), t('app.enseignant.horsLigne.manquantsTexte', { count: resultat.manquants.length }), [
          { text: t('app.commun.fermer') },
        ]);
        return;
      }
      if (resultat?.refus) {
        setRefus(resultat.refus === 'HEURE_INCOHERENTE' ? 'heure' : 'echec');
        return;
      }
      const scellee = await relire();
      if (scellee) await expedier(scellee);
    } catch {
      setRefus('echec');
    } finally {
      setAction(false);
    }
  };

  const supprimer = () =>
    Alert.alert(t('app.enseignant.horsLigne.supprimerTitre'), t('app.enseignant.horsLigne.supprimerTexte'), [
      { text: t('app.enseignant.appel.continuer'), style: 'cancel' },
      {
        text: t('app.enseignant.horsLigne.supprimer'),
        style: 'destructive',
        onPress: async () => {
          await abandonner(compte, cle).catch(() => null);
          router.replace('/appel/horsLigne');
        },
      },
    ]);

  const retour = (
    <Pressable onPress={() => (router.canGoBack() ? router.back() : router.replace('/appel/horsLigne'))} style={styles.icone} accessibilityRole="button" accessibilityLabel={t('app.commun.retour')}>
      <MaterialCommunityIcons name="arrow-left" size={24} color={couleurs.surCadre} />
    </Pressable>
  );

  const s = ligne?.seance ?? null;
  const etat = ligne?.etat ?? null;
  // Une lecture de coffre en cours, ou un compte qui n'est pas encore revenu
  const attenteLecture = idValide && (!compte || lecture === 'attente');
  const expiree = Boolean(ligne) && preparationExpiree(ligne.expire_le);
  const comptes = resumeChoix(ligne?.attendus ?? [], ligne?.choisis ?? {});
  const couleurBandeau = etat === 'envoye' ? couleurs.enCours : etat === 'refuse' || expiree ? couleurs.annule : couleurs.reporte;
  const bandeau = !ligne
    ? null
    : etat === 'envoye'
      ? [t('app.enseignant.horsLigne.envoyeTitre'), t('app.enseignant.horsLigne.envoyeA', { heure: heureDe(ligne.recu_le, i18n.language) })]
      : etat === 'refuse'
        ? [t('app.enseignant.horsLigne.refuseTitre'), t(`app.enseignant.horsLigne.codes.${ligne.code ?? 'REFUS'}`)]
        : expiree
          ? [t('app.enseignant.horsLigne.refuseTitre'), t('app.enseignant.horsLigne.expire')]
          : etat === 'attente'
            ? [t('app.enseignant.horsLigne.etats.attente'), t(`app.enseignant.horsLigne.codes.${ligne.code ?? 'RESEAU'}`)]
            : [t('app.enseignant.horsLigne.etats.brouillon'), t('app.enseignant.horsLigne.brouillon')];

  const entete = (
    <View>
      {s ? (
        <View style={styles.entete}>
          <Text style={styles.titre} accessibilityRole="header">
            {s.cours}
          </Text>
          <Text style={styles.detail}>{[jourDe(s.date, i18n.language), s.heure_debut && s.heure_fin ? `${s.heure_debut}–${s.heure_fin}` : null, s.salle, s.groupe].filter(Boolean).join(' · ')}</Text>
        </View>
      ) : null}
      {bandeau ? (
        <View style={[styles.bandeau, { borderLeftColor: couleurBandeau }]} accessibilityRole={etat === 'refuse' ? 'alert' : undefined}>
          <Text style={[styles.bandeauTitre, { color: couleurBandeau }]}>{bandeau[0]}</Text>
          <Text style={styles.bandeauTexte}>{bandeau[1]}</Text>
        </View>
      ) : null}
      {refus ? (
        <View style={styles.bandeau} accessibilityRole="alert">
          <Text style={styles.bandeauTexte}>{t(`app.enseignant.horsLigne.refus.${refus}`)}</Text>
        </View>
      ) : null}
      {etat === 'brouillon' && !expiree ? (
        <Text style={styles.compteur}>{t('app.enseignant.horsLigne.compteur', { choisis: comptes.choisis, attendus: comptes.attendus })}</Text>
      ) : null}
    </View>
  );

  const bouton = (icone, texte, action_) => (
    <Pressable onPress={action_} disabled={action} style={[styles.bouton, action && styles.boutonOccupe]} accessibilityRole="button">
      <MaterialCommunityIcons name={icone} size={22} color={couleurs.surAccent} />
      <Text style={styles.boutonTexte}>{texte}</Text>
    </Pressable>
  );

  return (
    <Ecran titre={t('app.enseignant.horsLigne.titre')} droite={retour} espaces={false}>
      {!idValide ? <Message>{t('app.enseignant.horsLigne.refus.introuvable')}</Message> : null}
      {idValide && attenteLecture ? <Message discret>{t('app.commun.chargement')}</Message> : null}
      {erreur ? <Message>{t(`app.enseignant.horsLigne.${erreur}`)}</Message> : null}
      {!attenteLecture && !erreur && !ligne && idValide ? (
        <View style={styles.bloc}>
          <Text style={styles.titre}>{t('app.enseignant.horsLigne.preparerTitre')}</Text>
          <Text style={styles.detail}>{t('app.enseignant.horsLigne.preparerTexte')}</Text>
          {refus ? <Text style={styles.refus}>{t(`app.enseignant.horsLigne.refus.${refus}`)}</Text> : null}
          {bouton('cloud-download-outline', t('app.enseignant.horsLigne.preparer'), preparerSeance)}
        </View>
      ) : null}
      {ligne && ligne.attendus.length ? (
        <FlatList
          data={ligne.attendus}
          keyExtractor={(e) => String(e.id_user)}
          ListHeaderComponent={entete}
          renderItem={({ item }) => (
            <LigneEtudiant
              etudiant={item}
              statut={statutChoisi(ligne.choisis, item.id_user)}
              changer={(statut) => cocher(item.id_user, statut)}
              enAttente={enAttente === item.id_user}
              desactive={action || etat !== 'brouillon' || expiree}
            />
          )}
        />
      ) : (
        <View>{entete}</View>
      )}
      {ligne && !ligne.attendus.length && etat === 'brouillon' ? <Message>{t('app.enseignant.appel.aucunEtudiant')}</Message> : null}
      {ligne && etat === 'brouillon' && !expiree && ligne.attendus.length ? (
        <View style={[styles.pied, { paddingBottom: margeBas + 12 }]}>{bouton('lock-outline', t('app.enseignant.horsLigne.terminer'), terminerSaisie)}</View>
      ) : null}
      {ligne && etat === 'attente' && !expiree ? (
        <View style={[styles.pied, { paddingBottom: margeBas + 12 }]}>{bouton('cloud-upload-outline', t('app.enseignant.horsLigne.envoyer'), () => expedier(ligne))}</View>
      ) : null}
      {ligne && (expiree || etat === 'refuse') ? (
        <View style={[styles.pied, { paddingBottom: margeBas + 12 }]}>
          {bouton('account-check-outline', t('app.enseignant.horsLigne.reprendreEnLigne'), () => router.replace(`/appel/${cle}`))}
          <Pressable onPress={supprimer} style={styles.lien} accessibilityRole="button">
            <Text style={styles.lienTexte}>{t('app.enseignant.horsLigne.supprimer')}</Text>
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
  detail: { color: t.couleurs.lettreAttenuee, fontFamily: t.polices.texte, fontSize: 14, lineHeight: 20 },
  bloc: { padding: 16, gap: 10 },
  refus: { color: t.couleurs.annule, fontFamily: t.polices.texte, fontSize: 14, lineHeight: 20 },
  bandeau: { marginHorizontal: 16, marginTop: 12, padding: 12, borderLeftWidth: 4, borderLeftColor: t.couleurs.reporte, borderRadius: t.rayons.sm, backgroundColor: t.couleurs.cellule, gap: 2 },
  bandeauTitre: { fontFamily: t.polices.panneauGras, fontSize: 14, textTransform: t.capitales, letterSpacing: espace(t, 1) },
  bandeauTexte: { color: t.couleurs.lettre, fontFamily: t.polices.texte, fontSize: 14, lineHeight: 20 },
  compteur: { paddingHorizontal: 16, paddingTop: 14, color: t.couleurs.lettre, fontFamily: t.polices.panneauGras, fontSize: 16, fontVariant: ['tabular-nums'] },
  pied: { paddingHorizontal: 16, paddingTop: 10, borderTopWidth: 1, borderTopColor: t.couleurs.filet, backgroundColor: t.couleurs.fond, gap: 4 },
  bouton: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, minHeight: CIBLE_TACTILE + 4, borderRadius: t.rayons.sm, backgroundColor: t.couleurs.accent },
  boutonOccupe: { opacity: 0.6 },
  boutonTexte: { color: t.couleurs.surAccent, fontFamily: t.polices.panneauGras, fontSize: 16, textTransform: t.capitales, letterSpacing: espace(t, 1) },
  lien: { minHeight: CIBLE_TACTILE, alignItems: 'center', justifyContent: 'center' },
  lienTexte: { color: t.couleurs.lettre, fontFamily: t.polices.texteGras, fontSize: 14, textDecorationLine: 'underline' },
}));
