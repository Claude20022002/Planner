// Rôle : appel d'une séance (MOB-02) : la liste des attendus, l'ouverture puis la fermeture, et une marque par étudiant, réversible.
import { useCallback, useEffect, useState } from 'react';
import { ActivityIndicator, FlatList, Text, View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import ArrowLeft from 'lucide-react-native/icons/arrow-left';
import ClipboardCheck from 'lucide-react-native/icons/clipboard-check';
import Lock from 'lucide-react-native/icons/lock';
import QrCode from 'lucide-react-native/icons/qr-code';
import Ecran, { Message } from '../../board/Ecran';
import FeuilleQr from '../../appel/FeuilleQr';
import LigneEtudiant from '../../appel/LigneEtudiant';
import SqueletteAppel from '../../appel/SqueletteAppel';
import useAttente from '../../appel/useAttente';
import useSuiviAppel from '../../appel/useSuiviAppel';
import { compter, raisonDuRefus } from '../../appel/statuts';
import { chargerAppel, fermerAppel, marquerEtudiant, ouvrirAppel } from '../../api/donnees';
import { textesEnseignant } from '../../enseignant/textes';
import { deA, heure, jour } from '../../quand';
import { heureEcole } from '../../../../shared/dates.js';
import { useTheme } from '../../theme';
import Appui from '../../ui/Appui';
import BoutonEntete from '../../ui/BoutonEntete';
import EtatLecture from '../../ui/EtatLecture';
import Icone from '../../ui/Icone';
import confirmer from '../../ui/confirmer';

/** Le jour de la séance, écrit en toutes lettres au-dessus de la liste */
const JOUR_LONG = { weekday: 'long', day: 'numeric', month: 'long' };

/** L'heure de l'école, au format que lit `heure` : le téléphone peut être dans un autre fuseau */
const heureEcoleDe = (instant) => {
  if (!instant) return '';
  const { heures, minutes } = heureEcole(new Date(instant));
  return `${heures}:${String(minutes).padStart(2, '0')}`;
};

/**
 * En ligne seulement : les noms ne quittent pas la mémoire de l'écran et rien ne s'écrit sur le
 * téléphone. Une marque s'affiche tout de suite, puis se confirme ; un refus la remet dans son état
 * d'avant, avec sa raison en bandeau lu par le lecteur d'écran. Appel ouvert, la liste suit les scans.
 */
export default function AppelSeance() {
  const { id } = useLocalSearchParams();
  const { t, i18n } = useTranslation();
  const router = useRouter();
  const { couleurs } = useTheme();
  const margeBas = useSafeAreaInsets().bottom;
  const tx = textesEnseignant(i18n.language);
  const [donnees, setDonnees] = useState(null);
  const [chargement, setChargement] = useState(true);
  const [erreur, setErreur] = useState(null);
  const [refus, setRefus] = useState(null);
  const [action, setAction] = useState(false);
  const [enAttente, setEnAttente] = useState(null);
  const [qr, setQr] = useState(false);
  // La forme des lignes, seulement quand la lecture dure plus d'une seconde (RI-35)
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

  const ouvert = Boolean(donnees?.appel?.ouvert);
  const { coupe, pendantUneMarque } = useSuiviAppel({ id, actif: ouvert && !action, recevoir: setDonnees });

  const reessayer = () => {
    setChargement(true);
    setErreur(null);
    charger();
  };

  // Une marque s'affiche tout de suite, puis se confirme ; un refus la remet dans son état d'avant
  const changer = async (idUser, statut) => {
    const avant = donnees?.etudiants.find((e) => e.id_user === idUser)?.statut ?? 'absent';
    const poser = (valeur) =>
      setDonnees((d) => ({
        ...d,
        etudiants: (d?.etudiants ?? []).map((e) => (e.id_user === idUser ? { ...e, statut: valeur, present: valeur !== 'absent' } : e)),
      }));
    setRefus(null);
    setEnAttente(idUser);
    poser(statut);
    try {
      await pendantUneMarque(() => marquerEtudiant(id, idUser, statut));
    } catch (e) {
      poser(avant);
      setRefus(raisonDuRefus(e));
    } finally {
      // Une autre ligne peut être en vol : seule la sienne libère l'indicateur
      setEnAttente((cle) => (cle === idUser ? null : cle));
    }
  };

  const ouvrir = async () => {
    setAction(true);
    setQr(false);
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
    confirmer({
      titre: tx.appel.fermerTitre,
      message: tx.appel.fermerTexte,
      annuler: tx.appel.continuer,
      action: tx.appel.fermer,
      surAction: async () => {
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
    });

  const retour = (
    <BoutonEntete icone={ArrowLeft} libelle={t('app.commun.retour')} onPress={() => (router.canGoBack() ? router.back() : router.replace('/'))} />
  );

  const s = donnees?.seance;
  const comptes = compter(donnees?.etudiants ?? []);
  const compteur = tx.appel.compteur(comptes.presents, comptes.attendus);
  const raison = refus ? tx.appel.refus[refus] : coupe ? tx.appel.suiviCoupe : null;
  const etatAppel = ouvert
    ? tx.appel.ouvertA(heure(heureEcoleDe(donnees.appel.ouvert_le), i18n.language))
    : donnees?.appel?.ferme_le
      ? tx.appel.fermeA(heure(heureEcoleDe(donnees.appel.ferme_le), i18n.language))
      : tx.appel.pasOuvert;

  const entete = (
    <View>
      {s ? (
        <View className="gap-1 px-4 pt-3">
          <Text className="font-gras text-2xl text-lettre" accessibilityRole="header" maxFontSizeMultiplier={1.4}>
            {s.cours}
          </Text>
          <Text className="font-texte text-sm text-lettre-attenuee">
            {[jour(s.date, i18n.language, JOUR_LONG), deA(s.heure_debut, s.heure_fin, i18n.language), s.salle, s.groupe].filter(Boolean).join(' · ')}
          </Text>
        </View>
      ) : null}
      {raison ? (
        // Le côté logique passe par `style` : NativeWind rendrait `border-s-4` en bord physique
        <View
          className="mx-4 mt-3 rounded-petit bg-cellule p-3"
          style={{ borderStartWidth: 4, borderStartColor: couleurs.reporte }}
          accessibilityRole="alert"
        >
          <Text className="font-texte text-sm leading-5 text-lettre">{raison}</Text>
        </View>
      ) : null}
      {donnees ? (
        <View className="gap-1 px-4 pt-3 pb-2">
          <Text className="font-gras text-base text-lettre" style={{ fontVariant: ['tabular-nums'] }}>
            {[compteur, comptes.retards ? tx.appel.retards(comptes.retards) : null].filter(Boolean).join(' · ')}
          </Text>
          <Text className="font-texte text-xs text-lettre-attenuee">{etatAppel}</Text>
        </View>
      ) : null}
    </View>
  );

  const libelle = ouvert ? tx.appel.fermer : tx.appel.ouvrir;

  return (
    <Ecran titre={tx.appel.titre} droite={retour} espaces={false}>
      {!idValide ? <Message>{tx.appel.refus.introuvable}</Message> : null}
      {idValide && attente ? <SqueletteAppel nombre={6} libelle={tx.appel.chargement} /> : null}
      {idValide && !chargement && erreur ? (
        <EtatLecture
          compact
          etat={erreur === 'reseau' ? 'horsLigne' : erreur === 'introuvable' ? 'introuvable' : 'echec'}
          phrase={tx.appel.refus[erreur]}
          libelleReessayer={t('app.tableau.reessayer')}
          // Réessayer n'avance à rien quand la séance n'est pas la sienne
          onReessayer={erreur === 'reseau' || erreur === 'echec' ? reessayer : undefined}
        />
      ) : null}
      {donnees && !donnees.etudiants?.length ? <Message>{tx.appel.aucunEtudiant}</Message> : null}
      {donnees?.etudiants?.length ? (
        <FlatList
          data={donnees.etudiants}
          keyExtractor={(e) => String(e.id_user)}
          ListHeaderComponent={entete}
          style={{ flex: 1 }}
          renderItem={({ item }) => (
            <LigneEtudiant
              etudiant={item}
              changer={(statut) => changer(item.id_user, statut)}
              desactive={action || enAttente === item.id_user}
              enAttente={enAttente === item.id_user}
              tx={tx}
            />
          )}
        />
      ) : null}
      {/* Le bouton existe même sans inscrit : une séance sans étudiant se ferme aussi */}
      {donnees ? (
        <View className="gap-2 border-t border-filet bg-fond px-4 pt-3" style={{ paddingBottom: margeBas + 12 }}>
          {ouvert ? (
            <Appui
              onPress={() => setQr(true)}
              disabled={action}
              className="min-h-12 flex-row items-center justify-center gap-2 rounded-petit border border-filet bg-cellule px-4"
              accessibilityRole="button"
              accessibilityState={{ disabled: action }}
              accessibilityLabel={tx.appel.qrAfficher}
            >
              <Icone de={QrCode} taille={22} couleur={couleurs.accent} />
              <Text className="font-demi text-base text-accent">{tx.appel.qrAfficher}</Text>
            </Appui>
          ) : null}
          <Appui
            haptique
            onPress={ouvert ? fermer : ouvrir}
            disabled={action}
            className="min-h-[52px] flex-row items-center justify-center gap-2 rounded-petit bg-accent px-4"
            accessibilityRole="button"
            accessibilityState={{ busy: action, disabled: action }}
            accessibilityLabel={libelle}
          >
            {/* L'attente se dit dans le bouton, à la place fixe de l'icône : le libellé ne bouge pas */}
            <View className="w-[22px] items-center justify-center">
              {action ? <ActivityIndicator size="small" color={couleurs.surAccent} /> : <Icone de={ouvert ? Lock : ClipboardCheck} taille={22} couleur={couleurs.surAccent} />}
            </View>
            <Text className="font-gras text-base text-sur-accent">{libelle}</Text>
          </Appui>
        </View>
      ) : null}
      {/* L'appel fermé ailleurs retire aussi le QR code */}
      {qr && ouvert ? <FeuilleQr id={id} compteur={compteur} fermer={() => setQr(false)} tx={tx} /> : null}
    </Ecran>
  );
}