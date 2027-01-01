// Rôle : écran Alertes en un seul fil (lot 13o) : annonces et alertes mêlées, rangées en Nouvelles, Aujourd'hui, Hier, Cette semaine, Plus tôt ; une ligne passe à lue quand on la touche, plus à l'ouverture ; « Tout marquer comme lu » et « Toutes les annonces ».
import { useCallback, useMemo, useState } from 'react';
import { SectionList, Text, View } from 'react-native';
import { useFocusEffect, useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import ChevronRight from 'lucide-react-native/icons/chevron-right';
import X from 'lucide-react-native/icons/x';
import Ecran from '../board/Ecran';
import { useAuth } from '../auth/AuthContext';
import { chargerAlertes, chargerAnnonces, marquerAlerteLue, marquerAlertesLues } from '../api/donnees';
import { elementsDuFil, figerSections, sectionsDuFil } from '../alertes/fil';
import { garderFil, lireFilGarde, phraseCopie } from '../alertes/garde';
import { alerteOuvrable, ecranDeLien } from '../alertes/liens';
import { recalibrer, retirerMarquees } from '../alertes/compteNonLues';
import { textesAlertes } from '../alertes/liste';
import LigneFil from '../alertes/LigneFil';
import { useTheme } from '../theme';
import Appui from '../ui/Appui';
import BoutonEntete from '../ui/BoutonEntete';
import { Filet } from '../ui/Groupe';
import Icone from '../ui/Icone';
import EtatLecture, { classerLecture } from '../ui/EtatLecture';
import { SqueletteListe } from '../ui/Squelette';

/** Le fil lit autant d'annonces ; au-delà, « Toutes les annonces » ouvre la liste complète (coordinateur, question 7) */
const ANNONCES_DU_FIL = 30;
// `garde` : la date de la copie gardée quand le fil est lu hors réseau (lot 13q), sinon null
const VIDE = { alertes: null, annonces: null, le: null, garde: null };

/** Un échec de lecture au toucher se garde au journal de développement, sans message à l'étudiant */
const noterEchec = (erreur) => {
  if (__DEV__) console.warn('Alerte non marquée lue', erreur);
};

export default function Alertes() {
  const { couleurs } = useTheme();
  const { t, i18n } = useTranslation();
  const router = useRouter();
  const { utilisateur } = useAuth();
  const margeBas = useSafeAreaInsets().bottom;
  const tx = textesAlertes(i18n.language);
  const [charge, setCharge] = useState(VIDE);
  const [cause, setCause] = useState(null);
  const [essai, setEssai] = useState(0);
  // Les lignes touchées depuis le chargement : lues tout de suite, remises non lues si la demande échoue
  const [lues, setLues] = useState(() => new Set());

  useFocusEffect(
    useCallback(() => {
      if (!utilisateur) return undefined;
      let vivant = true;
      setLues(new Set());
      const annonces = chargerAnnonces(ANNONCES_DU_FIL).catch(() => null);
      chargerAlertes(utilisateur.id_user, { nonLues: false })
        .then(async (alertes) => {
          const lesAnnonces = await annonces;
          if (!vivant) return;
          setCharge({ alertes, annonces: lesAnnonces, le: new Date(), garde: null });
          setCause(null);
          garderFil(utilisateur.id_user, { alertes, annonces: lesAnnonces });
        })
        .catch(async (erreur) => {
          const lesAnnonces = await annonces;
          const horsLigne = classerLecture(erreur) === 'horsLigne';
          // Hors réseau seulement : une erreur du serveur n'est pas cachée par une copie (question 2)
          const copie = horsLigne ? await lireFilGarde(utilisateur.id_user) : null;
          if (!vivant) return;
          if (copie) {
            setCharge({ alertes: copie.alertes, annonces: copie.annonces, le: new Date(), garde: copie.le });
            setCause(null);
            return;
          }
          setCharge({ alertes: [], annonces: lesAnnonces, le: new Date(), garde: null });
          setCause(horsLigne ? 'horsLigne' : 'echec');
        });
      return () => { vivant = false; };
      // `essai` relance la lecture : « Réessayer »
      // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [utilisateur, essai])
  );

  const maintenant = useMemo(() => charge.le ?? new Date(), [charge.le]);
  const elements = useMemo(() => elementsDuFil(charge.alertes, charge.annonces?.annonces), [charge]);
  // Chaque ligne garde sa section jusqu'au prochain chargement : la liste ne saute pas sous le doigt (question 4)
  const rangees = useMemo(() => figerSections(elements, maintenant), [elements, maintenant]);
  const sections = useMemo(
    () => sectionsDuFil(elements.map((e) => (lues.has(e.cle) ? { ...e, lue: true } : e)), maintenant, rangees),
    [elements, lues, maintenant, rangees]
  );
  // Sur la copie, rien ne part : une lecture envoyée hors réseau échouerait (question 4)
  const resteAlerteNonLue = !charge.garde && elements.some((e) => e.genre === 'alerte' && !e.lue && !lues.has(e.cle));
  const plusDAnnonces = (charge.annonces?.annonces.length ?? 0) >= ANNONCES_DU_FIL;

  const marquer = (cles) => setLues((avant) => new Set([...avant, ...cles]));
  const remettre = (cles) => setLues((avant) => new Set([...avant].filter((c) => !cles.includes(c))));

  const toucher = (e) => {
    if (!charge.garde && !e.lue && !lues.has(e.cle)) {
      marquer([e.cle]);
      // Une annonce se marque lue sur son écran, qui marque aussi l'alerte liée : le fil n'envoie rien
      // Le compte partagé ne bouge qu'après succès : un échec laisse la pastille.
      if (e.genre === 'alerte') {
        marquerAlerteLue(e.id).then(
          () => retirerMarquees([e.id]),
          (erreur) => { remettre([e.cle]); noterEchec(erreur); }
        );
      }
    }
    if (e.genre === 'annonce') router.push(`/annonce/${e.id}`);
    else if (alerteOuvrable(e.lien, utilisateur?.role)) router.push(ecranDeLien(e.lien, utilisateur?.role));
  };

  const toutLire = () => {
    const cles = elements.filter((e) => e.genre === 'alerte' && !e.lue).map((e) => e.cle);
    marquer(cles);
    marquerAlertesLues(utilisateur.id_user).then(
      () => recalibrer(),
      (erreur) => { remettre(cles); noterEchec(erreur); }
    );
  };

  const retour = (
    <BoutonEntete icone={X} libelle={t('app.commun.fermer')} onPress={() => (router.canGoBack() ? router.back() : router.replace('/'))} />
  );

  const reessayer = () => setEssai((n) => n + 1);
  const enTete = charge.garde ? (
    <View className="gap-1 px-4 pt-2">
      <Text className="font-texte text-sm text-lettre-attenuee" accessibilityLiveRegion="polite">{phraseCopie(charge.garde, maintenant, i18n.language)}</Text>
      <Appui onPress={reessayer} accessibilityRole="button" exterieur="self-start" className="min-h-12 justify-center px-2">
        <Text className="font-demi text-sm text-accent">{t('app.tableau.reessayer')}</Text>
      </Appui>
    </View>
  ) : resteAlerteNonLue ? (
    <View className="items-end px-4 pt-2">
      <Appui onPress={toutLire} accessibilityRole="button" className="min-h-12 justify-center px-2">
        <Text className="font-demi text-sm text-accent">{tx.toutLire}</Text>
      </Appui>
    </View>
  ) : null;

  const pied = plusDAnnonces ? (
    <Appui onPress={() => router.push('/annonces')} accessibilityRole="button" accessibilityLabel={tx.toutesAnnonces} className="min-h-12 flex-row items-center gap-3 px-4 py-3">
      <Text className="flex-1 font-demi text-base text-accent">{tx.toutesAnnonces}</Text>
      <Icone de={ChevronRight} taille={20} couleur={couleurs.lettreAttenuee} />
    </Appui>
  ) : null;

  const vide = charge.alertes === null ? <View className="px-4 pt-4"><SqueletteListe libelle={t('app.commun.chargement')} /></View>
    : cause === 'echec' ? <EtatLecture etat="echec" phrase={tx.erreur} libelleReessayer={t('app.tableau.reessayer')} onReessayer={reessayer} />
      : cause === 'horsLigne' ? <EtatLecture etat="horsLigne" phrase={tx.horsLigne} libelleReessayer={t('app.tableau.reessayer')} onReessayer={reessayer} />
        : <EtatLecture etat="vide" phrase={t('app.alertes.vide')} />;

  return (
    <Ecran titre={t('app.alertes.titre')} retour={retour} espaces={false}>
      <SectionList
        sections={sections}
        keyExtractor={(e) => e.cle}
        contentContainerStyle={{ paddingBottom: margeBas + 16 }}
        ListHeaderComponent={enTete}
        ListFooterComponent={pied}
        ListEmptyComponent={vide}
        ItemSeparatorComponent={Filet}
        stickySectionHeadersEnabled={false}
        renderSectionHeader={({ section }) => (
          <Text className="bg-fond px-4 pb-1 pt-4 font-demi text-base text-lettre" accessibilityRole="header">{tx.sections[section.cle]}</Text>
        )}
        renderItem={({ item }) => <LigneFil element={lues.has(item.cle) ? { ...item, lue: true } : item} maintenant={maintenant} onPress={() => toucher(item)} />}
      />
    </Ecran>
  );
}
