// Rôle : onglet Aujourd'hui : le bandeau des changements d'aujourd'hui et de demain, puis la prochaine séance, élément principal à la couleur de l'école (avenant 5, § 3.3), les changements, le reste de la journée, le prochain jour de cours, puis ce qui arrive (examens, jours sans cours) et les annonces.
import { useCallback, useRef, useSyncExternalStore } from 'react';
import { RefreshControl, ScrollView, Text, View } from 'react-native';
import { useFocusEffect, useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import Bell from 'lucide-react-native/icons/bell';
import { formatDayLabel } from '../../../../shared/session.js';
import Ecran, { Message } from '../../board/Ecran';
import Spotlight from '../../board/Spotlight';
import SpotlightVide from '../../board/SpotlightVide';
import DecorFond from '../../navigation/DecorFond';
import Nuages from '../../navigation/Nuages';
import { ouvrirSeance } from '../../seance/ouvrir';
import { useAuth } from '../../auth/AuthContext';
import useAccueil from '../../accueil/useAccueil';
import CarteDemande from '../../accueil/CarteDemande';
import BlocChangements, { ALERTES_AFFICHEES } from '../../accueil/BlocChangements';
import BandeauChangements from '../../alertes/BandeauChangements';
import { nonLuesCourantes, relireNonLues, suivreNonLues } from '../../alertes/compteNonLues';
import { libelleCloche, nombreAlertesNonLues } from '../../alertes/liste';
import BlocAVenir from '../../accueil/BlocAVenir';
import { annoncesRecentes, elementsAVenir } from '../../accueil/aVenir';
import useAVenir from '../../accueil/useAVenir';
import CarteSeance from '../../semaine/CarteSeance';
import { CIBLE_TACTILE, useTheme } from '../../theme';
import Apparition, { useCascade } from '../../ui/Apparition';
import Appui from '../../ui/Appui';
import Groupe from '../../ui/Groupe';
import Icone from '../../ui/Icone';
import EtatLecture from '../../ui/EtatLecture';
import { useMargeOnglets } from '../../verre/Verre';
import { couleursRoue } from '../../ui/rafraichir';
import { heure } from '../../quand';

const CASCADE = 'accueil';

/** Le nombre affiché sur la pastille de la cloche ; au-delà de 99, « 99+ » */
const textePastille = (n) => (n > 99 ? '99+' : String(n));

/** Aujourd'hui : prochaine séance, changements récents, reste de la journée et prochain jour de cours. */
export default function Accueil() {
  const { couleurs } = useTheme();
  const margeBas = useMargeOnglets();
  const { t, i18n } = useTranslation();
  const router = useRouter();
  const { utilisateur, role } = useAuth();
  // L'enseignant suit sa journée : pas de supports de cours ni de devoirs à venir (MOB-02)
  const enseignant = role === 'enseignant';
  const a = useAccueil(utilisateur);
  const { etat, vedette, duJour, prochainJour } = a;
  // La cloche lit le compte partagé (liste complète des non lues), pas l'historique plafonné du bandeau.
  const alertes = useSyncExternalStore(suivreNonLues, nonLuesCourantes);
  // Examens, annonces et événements de l'étudiant : rien à lire pour l'enseignant (routes étudiantes)
  const av = useAVenir({ actif: !enseignant });
  const aVenir = elementsAVenir({ seances: a.seances, evenements: av.evenements, examens: av.examens, maintenant: a.maintenant });
  const annonces = annoncesRecentes(av.annonces);
  useCascade(CASCADE, !etat.chargement);
  const ouvrir = (s) => ouvrirSeance(router, s);
  // Rang d'apparition continu d'un bloc à l'autre : la vedette, les alertes, puis les séances
  const rangAlertes = vedette ? 1 : 0;
  const rangSeances = rangAlertes + Math.min(a.changementsAnciens.length, ALERTES_AFFICHEES);
  const nonLues = nombreAlertesNonLues(alertes);

  // Au retour sur l'onglet (après Alertes, qui marque tout lu), les alertes sont relues ; pas au premier affichage, déjà chargé
  const premierAffichage = useRef(true);
  const { relireAlertes } = a;
  const idUser = utilisateur?.id_user;
  useFocusEffect(useCallback(() => {
    if (premierAffichage.current) premierAffichage.current = false;
    else {
      relireAlertes();
      relireNonLues(idUser);
    }
  }, [relireAlertes, idUser]));

  // Le scan et le compte ont leur onglet (avenant 5, § 3.1) : l'en-tête ne garde que les alertes
  const cloche = (
    <Appui onPress={() => router.push('/alertes')} accessibilityRole="button" accessibilityLabel={libelleCloche(i18n.language, alertes)} style={{ width: CIBLE_TACTILE, height: CIBLE_TACTILE }} className="items-center justify-center">
      <Icone de={Bell} />
      {/* La pastille chiffrée (avenant 5, § 3.5) ; le nombre est déjà dans le nom du bouton */}
      {nonLues > 0 ? (
        <View importantForAccessibility="no-hide-descendants" accessibilityElementsHidden className="items-center justify-center rounded-pilule border-2 border-fond bg-accent px-1" style={{ position: 'absolute', top: 4, start: 24, height: 20, minWidth: 20 }}>
          <Text className="font-demi text-xs text-sur-accent" maxFontSizeMultiplier={1.2}>{textePastille(nonLues)}</Text>
        </View>
      ) : null}
    </Appui>
  );

  return (
    <Ecran titre={t('app.onglets.aujourdhui')} droite={cloche}>
      {/* Les nuages du site, fixes derrière le contenu (chef, 13 déc.) */}
      <View className="flex-1">
      <Nuages />
      <ScrollView
        contentContainerStyle={{ paddingBottom: margeBas }}
        scrollIndicatorInsets={{ bottom: margeBas }}
        refreshControl={<RefreshControl refreshing={etat.rafraichit} onRefresh={() => { a.rafraichir(); av.charger(); }} {...couleursRoue(couleurs)} />}
      >
        {/* Les changements d'aujourd'hui et de demain, lus ou non, au-dessus de la séance principale (avenant 5, § 3.5) */}
        <BandeauChangements alertes={a.toutesAlertes} maintenant={a.maintenant} />
        {etat.le ? <Message discret>{t(etat.horsLigne ? 'app.tableau.horsLigne' : 'app.tableau.misAJour', { heure: heure(etat.le, i18n.language) })}</Message> : null}
        {etat.erreur ? (
          <EtatLecture etat="echec" phrase={t('app.tableau.erreur')} libelleReessayer={t('app.tableau.reessayer')} onReessayer={() => a.charger()} />
        ) : null}
        {etat.chargement && !vedette && !etat.erreur ? <EtatLecture etat="chargement" nombreSquelette={2} libelleChargement={t('app.commun.chargement')} /> : null}

        {vedette ? (
          <Apparition cle={CASCADE} rang={0}>
            <Spotlight
              seance={vedette.session}
              phase={vedette.phase}
              maintenant={a.maintenant}
              supports={enseignant ? undefined : a.supports[a.codeVedette]}
              onPress={() => ouvrir(vedette.session)}
              onSupports={enseignant ? undefined : () => {
                const id = vedette.session.raw?.cours?.id_cours;
                if (id) router.push({ pathname: '/cours/[classe]', params: { classe: String(id), nom: vedette.session.course ?? '', ligne: vedette.session.lineKey != null ? String(vedette.session.lineKey) : '' } });
              }}
            />
          </Apparition>
        ) : !etat.chargement && !etat.erreur ? (
          <Apparition cle={CASCADE} rang={0}><SpotlightVide /></Apparition>
        ) : null}

        {enseignant ? null : <CarteDemande />}

        <BlocChangements alertes={a.changementsAnciens} cascade={CASCADE} rang={rangAlertes} />

        {duJour.length > 0 ? (
          <View>
            <Text className="px-4 pb-1 pt-4 font-moyen text-sm text-lettre-attenuee" accessibilityRole="header">{t('app.tableau.aujourdhui')}</Text>
            <Groupe>
              {duJour.map((s, i) => (
                <Apparition key={s.id} cle={CASCADE} rang={rangSeances + i}><CarteSeance groupee seance={s} onPress={() => ouvrir(s)} /></Apparition>
              ))}
            </Groupe>
          </View>
        ) : null}

        {prochainJour ? (
          <View>
            <Text className="px-4 pb-1 pt-4 font-moyen text-sm capitalize text-lettre-attenuee" accessibilityRole="header">{formatDayLabel(prochainJour.date, i18n.language)}</Text>
            <Groupe>
              {prochainJour.items.map((s, i) => (
                <Apparition key={s.id} cle={CASCADE} rang={rangSeances + duJour.length + i}><CarteSeance groupee seance={s} onPress={() => ouvrir(s)} /></Apparition>
              ))}
            </Groupe>
          </View>
        ) : null}

        {enseignant ? null : <BlocAVenir elements={aVenir} annonces={annonces} cascade={CASCADE} rang={rangSeances + duJour.length + (prochainJour?.items.length ?? 0)} />}
        {/* Le décor du site, après le contenu (avenant 5, § 3.4) */}
        <DecorFond />
      </ScrollView>
      </View>
    </Ecran>
  );
}
