// Rôle : onglet Aujourd'hui : la prochaine séance en tête, les changements, le reste de la journée, le prochain jour de cours, puis ce qui arrive (examens, jours sans cours) et les annonces.
import { RefreshControl, ScrollView, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import Bell from 'lucide-react-native/icons/bell';
import { formatDayLabel } from '../../../../shared/session.js';
import Ecran, { Message } from '../../board/Ecran';
import Spotlight from '../../board/Spotlight';
import { ouvrirSeance } from '../../seance/ouvrir';
import { useAuth } from '../../auth/AuthContext';
import useAccueil from '../../accueil/useAccueil';
import BlocChangements, { ALERTES_AFFICHEES } from '../../accueil/BlocChangements';
import BlocAVenir from '../../accueil/BlocAVenir';
import { annoncesRecentes, elementsAVenir } from '../../accueil/aVenir';
import useAVenir from '../../accueil/useAVenir';
import CarteSeance from '../../semaine/CarteSeance';
import { CIBLE_TACTILE, useTheme } from '../../theme';
import Apparition, { useCascade } from '../../ui/Apparition';
import Appui from '../../ui/Appui';
import BoutonCompte from '../../ui/BoutonCompte';
import Icone from '../../ui/Icone';
import { SqueletteListe } from '../../ui/Squelette';
import { useMargeOnglets } from '../../verre/Verre';

const CASCADE = 'accueil';

/** Aujourd'hui : prochaine séance, changements récents, reste de la journée et prochain jour de cours. */
export default function Accueil() {
  const { couleurs } = useTheme();
  const margeBas = useMargeOnglets();
  const { t, i18n } = useTranslation();
  const router = useRouter();
  const { utilisateur } = useAuth();
  const a = useAccueil(utilisateur);
  const { etat, vedette, duJour, prochainJour, alertes } = a;
  const av = useAVenir();
  const aVenir = elementsAVenir({ seances: a.seances, evenements: av.evenements, examens: av.examens, maintenant: a.maintenant });
  const annonces = annoncesRecentes(av.annonces);
  useCascade(CASCADE, !etat.chargement);
  const langue = i18n.language === 'en' ? 'en-GB' : 'fr-FR';
  const ouvrir = (s) => ouvrirSeance(router, s);
  // Rang d'apparition continu d'un bloc à l'autre : la vedette, les alertes, puis les séances
  const rangAlertes = vedette ? 1 : 0;
  const rangSeances = rangAlertes + Math.min(alertes.length, ALERTES_AFFICHEES);

  // Le scan a son onglet, au milieu de la barre du bas : l'en-tête ne garde que les alertes et le compte
  const cloche = (
    <Appui onPress={() => router.push('/alertes')} accessibilityRole="button" accessibilityLabel={`${t('app.tableau.alertes')} : ${alertes.length}`} style={{ width: CIBLE_TACTILE, height: CIBLE_TACTILE }} className="items-center justify-center">
      <Icone de={Bell} />
      {alertes.length > 0 ? <View className="absolute right-3 top-3 h-2 w-2 rounded-pilule bg-reporte" /> : null}
    </Appui>
  );

  return (
    <Ecran titre={t('app.onglets.aujourdhui')} droite={<View className="flex-row items-center">{cloche}<BoutonCompte /></View>}>
      <ScrollView
        contentContainerStyle={{ paddingBottom: margeBas }}
        scrollIndicatorInsets={{ bottom: margeBas }}
        refreshControl={<RefreshControl refreshing={etat.rafraichit} onRefresh={() => { a.rafraichir(); av.charger(); }} tintColor={couleurs.lettre} colors={[couleurs.accent]} />}
      >
        {etat.le ? <Message discret>{t(etat.horsLigne ? 'app.tableau.horsLigne' : 'app.tableau.misAJour', { heure: new Date(etat.le).toLocaleTimeString(langue, { hour: '2-digit', minute: '2-digit' }) })}</Message> : null}
        {etat.erreur ? (
          <View>
            <Message>{t('app.tableau.erreur')}</Message>
            <Appui onPress={() => a.charger()} accessibilityRole="button" className="mx-4 min-h-[48px] justify-center">
              <Text className="font-demi text-base text-accent underline">{t('app.tableau.reessayer')}</Text>
            </Appui>
          </View>
        ) : null}
        {etat.chargement && !vedette && !etat.erreur ? <View className="px-4 pt-2"><SqueletteListe nombre={2} libelle={t('app.commun.chargement')} /></View> : null}

        {vedette ? (
          <Apparition cle={CASCADE} rang={0}>
            <Spotlight
              seance={vedette.session}
              phase={vedette.phase}
              maintenant={a.maintenant}
              supports={a.supports[a.codeVedette]}
              onPress={() => ouvrir(vedette.session)}
              onSupports={() => {
                const id = vedette.session.raw?.cours?.id_cours;
                if (id) router.push({ pathname: '/cours/[classe]', params: { classe: String(id), nom: vedette.session.course ?? '', ligne: vedette.session.lineKey != null ? String(vedette.session.lineKey) : '' } });
              }}
            />
          </Apparition>
        ) : !etat.chargement && !etat.erreur ? (
          <View>
            <Text className="px-4 pt-6 font-gras text-xl text-lettre">{t('board.noSessionsTitle')}</Text>
            <Message>{t('board.noSessionsBody')}</Message>
          </View>
        ) : null}

        <BlocChangements alertes={alertes} cascade={CASCADE} rang={rangAlertes} />

        {duJour.length > 0 ? (
          <View>
            <Text className="px-4 pb-1.5 pt-5 font-demi text-sm text-lettre-attenuee" accessibilityRole="header">{t('app.tableau.aujourdhui')}</Text>
            {duJour.map((s, i) => (
              <Apparition key={s.id} cle={CASCADE} rang={rangSeances + i}><CarteSeance seance={s} onPress={() => ouvrir(s)} /></Apparition>
            ))}
          </View>
        ) : null}

        {prochainJour ? (
          <View>
            <Text className="px-4 pb-1.5 pt-5 font-demi text-sm capitalize text-lettre-attenuee" accessibilityRole="header">{formatDayLabel(prochainJour.date, i18n.language)}</Text>
            {prochainJour.items.map((s, i) => (
              <Apparition key={s.id} cle={CASCADE} rang={rangSeances + duJour.length + i}><CarteSeance seance={s} onPress={() => ouvrir(s)} /></Apparition>
            ))}
          </View>
        ) : null}

        <BlocAVenir elements={aVenir} annonces={annonces} cascade={CASCADE} rang={rangSeances + duJour.length + (prochainJour?.items.length ?? 0)} />
      </ScrollView>
    </Ecran>
  );
}
