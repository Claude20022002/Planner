// Rôle : appel d'une séance hors ligne (MOB-08) : préparer avec du réseau, cocher sans réseau, sceller, envoyer au retour.
import { useCallback, useEffect, useState } from 'react';
import { ActivityIndicator, Alert, FlatList, Text, View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import ArrowLeft from 'lucide-react-native/icons/arrow-left';
import ClipboardCheck from 'lucide-react-native/icons/clipboard-check';
import CloudDownload from 'lucide-react-native/icons/cloud-download';
import CloudUpload from 'lucide-react-native/icons/cloud-upload';
import LockKeyhole from 'lucide-react-native/icons/lock-keyhole';
import Ecran, { Message } from '../../../board/Ecran';
import LigneEtudiant from '../../../appel/LigneEtudiant';
import { useAuth } from '../../../auth/AuthContext';
import { abandonner, choisir, envoyer, preparer, preparation, rafraichir, terminer } from '../../../appel/horsLigne/file';
import { cochesProvisoires, preparationExpiree, resumeChoix, statutChoisi } from '../../../appel/horsLigne/regles';
import BandeauProvisoire from './BandeauProvisoire';
import { detailSeance, etatCoffre, heureDe } from '../../../appel/horsLigne/affichage';
import { textesEnseignant } from '../../../enseignant/textes';
import { useTheme } from '../../../theme';
import Appui from '../../../ui/Appui';
import BoutonEntete from '../../../ui/BoutonEntete';
import EtatLecture from '../../../ui/EtatLecture';
import confirmer from '../../../ui/confirmer';
import Icone from '../../../ui/Icone';

// Ce que le serveur refuse au moment de préparer, dit avec les mots de l'enseignant
const raisonPreparation = (erreur) => {
  if (erreur?.code === 'RESEAU') return 'reseau';
  if (erreur?.code === 'LIMITE_PREPARATIONS') return 'limite';
  if (erreur?.statut === 403) return 'droit';
  if (erreur?.statut === 404) return 'introuvable';
  if (erreur?.statut === 409) return 'moment';
  return 'echec';
};
export default function AppelHorsLigne() {
  const { id } = useLocalSearchParams();
  const { t, i18n } = useTranslation();
  const router = useRouter();
  const { couleurs } = useTheme();
  const margeBas = useSafeAreaInsets().bottom;
  const { utilisateur, compte: compteSession, etat: etatSession } = useAuth();
  const compte = compteSession ?? utilisateur?.id_user;
  const tx = textesEnseignant(i18n.language);
  const cle = String(id ?? '');
  const idValide = /^\d{1,10}$/.test(cle);
  const sansCompte = !compte && Boolean(etatSession) && etatSession !== 'chargement';
  const [ligne, setLigne] = useState(null);
  const [lecture, setLecture] = useState('attente');
  const [erreur, setErreur] = useState(null);
  const [refus, setRefus] = useState(null);
  const [action, setAction] = useState(false);
  const [enAttente, setEnAttente] = useState(null);

  const relire = useCallback(
    () => preparation(compte, cle).then((l) => (setLigne(l), l)),
    [compte, cle]
  );

  // Première lecture : le coffre d'abord, puis la reprise en ligne du verrou d'horloge ; un refus
  // de droit ou un repère perdu purge les noms au coffre, la relecture les efface donc de l'écran
  const charger = useCallback(
    () =>
      preparation(compte, cle).then(
        (locale) => {
          setLigne(locale);
          setLecture('fait');
          if (locale) rafraichir(compte, cle).catch(() => null).then(relire).catch(() => null);
        },
        (e) => {
          setErreur(etatCoffre(e));
          setLecture('fait');
        }
      ),
    [compte, cle, relire]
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
        Alert.alert(tx.horsLigne.manquantsTitre, tx.horsLigne.manquantsTexte(resultat.manquants.length), [{ text: t('app.commun.fermer') }]);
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
    confirmer({
      titre: tx.horsLigne.supprimerTitre,
      message: tx.horsLigne.supprimerTexte,
      annuler: tx.appel.continuer,
      action: tx.horsLigne.supprimer,
      surAction: async () => {
        await abandonner(compte, cle).catch(() => null);
        router.replace('/appel/horsLigne');
      },
    });

  const retour = (
    <BoutonEntete icone={ArrowLeft} libelle={t('app.commun.retour')} onPress={() => (router.canGoBack() ? router.back() : router.replace('/appel/horsLigne'))} />
  );

  const s = ligne?.seance ?? null;
  const etat = ligne?.etat ?? null;
  // Une lecture de coffre en cours, ou un compte qui n'est pas encore revenu ; sans compte, aucune attente
  const attenteLecture = idValide && !sansCompte && (!compte || lecture === 'attente');
  const expiree = Boolean(ligne) && preparationExpiree(ligne.expire_le);
  const comptes = resumeChoix(ligne?.attendus ?? [], ligne?.choisis ?? {});
  const couleurBandeau = etat === 'envoye' ? couleurs.enCours : etat === 'refuse' || expiree ? couleurs.annule : couleurs.reporte;
  const bandeau = !ligne
    ? null
    : etat === 'envoye'
      ? [tx.horsLigne.envoyeTitre, tx.horsLigne.envoyeA(heureDe(ligne.recu_le, i18n.language))]
      : etat === 'refuse'
        ? [tx.horsLigne.refuseTitre, tx.horsLigne.codes[ligne.code ?? 'REFUS'] ?? tx.horsLigne.codes.REFUS]
        : expiree
          ? [tx.horsLigne.refuseTitre, tx.horsLigne.expire]
          : etat === 'attente'
            ? [tx.horsLigne.etats.attente, tx.horsLigne.codes[ligne.code ?? 'RESEAU'] ?? tx.horsLigne.codes.RESEAU]
            : [tx.horsLigne.etats.brouillon, tx.horsLigne.brouillon];

  const entete = (
    <View>
      {s ? (
        <View className="gap-1 px-4 pt-3">
          <Text className="font-gras text-2xl text-lettre" accessibilityRole="header" maxFontSizeMultiplier={1.4}>
            {s.cours}
          </Text>
          <Text className="font-texte text-sm text-lettre-attenuee">{detailSeance(s, i18n.language)}</Text>
        </View>
      ) : null}
      {bandeau ? (
        // Le côté logique passe par `style` : NativeWind rendrait `border-s-4` en bord physique
        <View
          className="mx-4 mt-3 gap-1 rounded-petit bg-cellule p-3"
          style={{ borderStartWidth: 4, borderStartColor: couleurBandeau }}
          accessibilityRole={etat === 'refuse' ? 'alert' : undefined}
        >
          <Text className="font-demi text-sm" style={{ color: couleurBandeau }} maxFontSizeMultiplier={1.4}>
            {bandeau[0]}
          </Text>
          <Text className="font-texte text-sm leading-5 text-lettre">{bandeau[1]}</Text>
        </View>
      ) : null}
      {etat === 'brouillon' && !expiree ? (
        <Text className="px-4 pt-3 font-gras text-base text-lettre" style={{ fontVariant: ['tabular-nums'] }} maxFontSizeMultiplier={1.4}>
          {tx.horsLigne.compteur(comptes.choisis, comptes.attendus)}
        </Text>
      ) : null}
    </View>
  );

  const bouton = (icone, libelle, surAction) => (
    <Appui
      haptique
      onPress={surAction}
      disabled={action}
      className="min-h-[52px] flex-row items-center justify-center gap-2 rounded-petit bg-accent px-4"
      accessibilityRole="button"
      accessibilityState={{ busy: action, disabled: action }}
      accessibilityLabel={libelle}
    >
      {/* L'attente se dit dans le bouton, à la place fixe de l'icône : le libellé ne bouge pas */}
      <View className="w-[22px] items-center justify-center">
        {action ? <ActivityIndicator size="small" color={couleurs.surAccent} /> : <Icone de={icone} taille={22} couleur={couleurs.surAccent} />}
      </View>
      <Text className="font-gras text-base text-sur-accent">{libelle}</Text>
    </Appui>
  );

  return (
    <Ecran titre={tx.horsLigne.titre} droite={retour} espaces={false}>
      {!idValide ? <Message>{tx.horsLigne.refus.introuvable}</Message> : null}
      {attenteLecture ? <Message discret>{t('app.commun.chargement')}</Message> : null}
      {idValide && sansCompte ? <Message>{tx.horsLigne.sansCompte}</Message> : null}
      {erreur ? (
        <EtatLecture
          etat="echec"
          phrase={tx.horsLigne[erreur === 'echec' ? 'echecPreparation' : erreur]}
          libelleReessayer={t('app.tableau.reessayer')}
          onReessayer={erreur === 'echec' ? () => (setErreur(null), setLecture('attente'), charger()) : undefined}
        />
      ) : null}
      {!attenteLecture && !erreur && !sansCompte && !ligne && idValide ? (
        <View className="mx-4 mt-3 gap-3 rounded-petit bg-cellule p-4">
          <Text className="font-gras text-lg text-lettre" accessibilityRole="header">
            {tx.horsLigne.preparerTitre}
          </Text>
          <Text className="font-texte text-sm leading-5 text-lettre-attenuee">{tx.horsLigne.preparerTexte}</Text>
          {bouton(CloudDownload, tx.horsLigne.preparer, preparerSeance)}
        </View>
      ) : null}
      {refus ? (
        <View
          className="mx-4 mt-3 rounded-petit bg-cellule p-3"
          style={{ borderStartWidth: 4, borderStartColor: couleurs.annule }}
          accessibilityRole="alert"
        >
          <Text className="font-texte text-sm leading-5 text-lettre">{tx.horsLigne.refus[refus]}</Text>
        </View>
      ) : null}
      {cochesProvisoires(ligne) && (etat === 'brouillon' || etat === 'attente') ? <BandeauProvisoire tx={tx} onReprendre={() => router.replace(`/appel/${cle}`)} /> : null}
      {ligne && ligne.attendus.length ? (
        <FlatList
          data={ligne.attendus}
          keyExtractor={(e) => String(e.id_user)}
          ListHeaderComponent={entete}
          style={{ flex: 1 }}
          renderItem={({ item }) => (
            <LigneEtudiant
              etudiant={item}
              statut={statutChoisi(ligne.choisis, item.id_user)}
              changer={(statut) => cocher(item.id_user, statut)}
              enAttente={enAttente === item.id_user}
              desactive={Boolean(action) || etat !== 'brouillon' || expiree}
              provisoire={Boolean(ligne.choisis?.[item.id_user]?.provisoire)}
              tx={tx}
            />
          )}
        />
      ) : (
        <View>{entete}</View>
      )}
      {ligne && !ligne.attendus.length && etat === 'brouillon' ? <Message>{tx.appel.aucunEtudiant}</Message> : null}
      {ligne && etat === 'brouillon' && !expiree && ligne.attendus.length ? (
        <View className="border-t border-filet bg-fond px-4 pt-3" style={{ paddingBottom: margeBas + 12 }}>
          {bouton(LockKeyhole, tx.horsLigne.terminer, terminerSaisie)}
        </View>
      ) : null}
      {ligne && etat === 'attente' && !expiree ? (
        <View className="border-t border-filet bg-fond px-4 pt-3" style={{ paddingBottom: margeBas + 12 }}>
          {bouton(CloudUpload, tx.horsLigne.envoyer, () => expedier(ligne))}
        </View>
      ) : null}
      {ligne && (expiree || (etat === 'refuse' && ligne.code !== 'DROIT_RETIRE')) ? (
        <View className="gap-1 border-t border-filet bg-fond px-4 pt-3" style={{ paddingBottom: margeBas + 12 }}>
          {bouton(ClipboardCheck, tx.horsLigne.reprendreEnLigne, () => router.replace(`/appel/${cle}`))}
          <Appui onPress={supprimer} className="min-h-12 items-center justify-center" accessibilityRole="button" accessibilityLabel={tx.horsLigne.supprimer}>
            <Text className="font-demi text-sm text-lettre underline">{tx.horsLigne.supprimer}</Text>
          </Appui>
        </View>
      ) : null}
    </Ecran>
  );
}
