// Rôle : calendrier de l'année en frise verticale. Un événement ouvre son écran, un semestre ouvre un panneau, aujourd'hui n'ouvre rien.
import { useCallback, useRef, useState } from 'react';
import { RefreshControl, ScrollView, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import ArrowLeft from 'lucide-react-native/icons/arrow-left';
import Ecran, { Message } from '../../board/Ecran';
import { chargerCalendrierAnnee } from '../../etudes/calendrierAnnee';
import EtatsEcran from '../../etudes/EtatsEcran';
import FriseVerticale from '../../etudes/FriseVerticale.jsx';
import { dateCourte } from '../../etudes/format';
import { elementsFrise, ouverture } from '../../etudes/friseAnnee';
import { poserFriseVerticale } from '../../etudes/poseFrise';
import { textesEtudes } from '../../etudes/textes';
import { useEcranEtudes } from '../../etudes/useEcranEtudes';
import { useTheme } from '../../theme';
import Appui from '../../ui/Appui';
import Icone from '../../ui/Icone';
import { couleursRoue } from '../../ui/rafraichir';

const CLE = 'etudes.calendrier';

/** Le calendrier est gardé tel quel : il ne contient ni séance ni nom de personne */
const garderTout = (cal) => cal;

const plage = (debut, fin, langue) => {
  if (!debut) return '';
  if (!fin || fin === debut) return dateCourte(debut, langue);
  return `${dateCourte(debut, langue)} – ${dateCourte(fin, langue)}`;
};

const nommer = (el, langue, tx) => {
  if (el.genre === 'repere') return tx.aujourdhui;
  const nature = tx.natures?.[el.nature] || '';
  const quand = plage(el.date_debut, el.date_fin, langue);
  return [nature, el.titre, quand].filter(Boolean).join(', ');
};

export default function EcranCalendrier() {
  const router = useRouter();
  const { i18n, t } = useTranslation();
  const theme = useTheme();
  const margeBas = useSafeAreaInsets().bottom;
  const tx = textesEtudes(i18n.language).calendrier;
  const langue = i18n.language;
  const [panneauCle, setPanneauCle] = useState(null);
  const scroll = useRef(null);
  const contenu = useRef(null);
  const aScrolle = useRef(false);
  const { donnees, etat, recharger } = useEcranEtudes({ cle: CLE, charger: chargerCalendrierAnnee, versCache: garderTout });
  const surTirer = useCallback(() => recharger({ silencieux: true }), [recharger]);
  const ouvrir = useCallback((el) => {
    const action = ouverture(el);
    if (action.genre === 'panneau') setPanneauCle(el.cle);
    else if (action.genre === 'route') router.push(action.route);
  }, [router]);

  const retour = (
    <Appui
      onPress={() => (router.canGoBack() ? router.back() : router.replace('/etudes'))}
      accessibilityRole="button"
      accessibilityLabel={t('app.commun.retour')}
      className="w-11 h-11 items-center justify-center"
    >
      <Icone de={ArrowLeft} couleur={theme.couleurs.surCadre} />
    </Appui>
  );

  const vide = Boolean(
    donnees
    && !donnees.evenements?.length
    && !donnees.periodes?.length
    && !etat.chargement
    && !etat.erreur
  );
  const elements = donnees && !vide ? elementsFrise(donnees) : [];
  const pose = poserFriseVerticale(donnees?.annee, elements);
  const panneau = elements.find((e) => e.cle === panneauCle && e.genre === 'semestre') ?? null;
  const moisOuverture = pose.moisOuverture;
  const memoriser = (cle, noeud) => {
    if (aScrolle.current || cle !== moisOuverture || !noeud || !contenu.current) return;
    aScrolle.current = true;
    noeud.measureLayout(
      contenu.current,
      (_x, y) => {
        scroll.current?.scrollTo({ y: Math.max(0, y), animated: false });
      },
      () => {
        aScrolle.current = false;
      },
    );
  };

  return (
    <Ecran titre={tx.titre} droite={retour} espaces={false}>
      <ScrollView
        ref={scroll}
        className="flex-1 bg-fond"
        contentContainerStyle={{ paddingBottom: margeBas + 24, paddingHorizontal: 16, paddingTop: 16, gap: 16 }}
        refreshControl={(
          <RefreshControl refreshing={etat.rafraichit} onRefresh={surTirer} {...couleursRoue(theme.couleurs)} />
        )}
      >
        <View ref={contenu} collapsable={false} className="gap-4">
          <EtatsEcran etat={etat} donnees={donnees} tx={tx} langue={langue} onReessayer={() => recharger()} />
          {donnees && !etat.erreur ? (
            <>
              {donnees.annee?.libelle ? (
                <Text className="text-lettre-attenuee font-texte text-sm">{donnees.annee.libelle}</Text>
              ) : null}
              {vide ? <Message>{tx.vide}</Message> : null}
              <FriseVerticale
                pose={pose}
                langue={langue}
                tx={tx}
                theme={theme}
                panneauCle={panneau?.cle}
                onOuvrir={ouvrir}
                onMois={memoriser}
              />
              {panneau ? (
                <View
                  accessible
                  accessibilityRole="text"
                  accessibilityLabel={nommer({ ...panneau, nature: 'semestre' }, langue, tx)}
                  className="bg-cellule rounded-petit px-4 py-3"
                >
                  <Text className="text-lettre-attenuee font-texte text-sm">{tx.natures.semestre}</Text>
                  <Text className="text-lettre font-demi text-base leading-6">{panneau.titre}</Text>
                  <Text className="text-lettre-attenuee font-texte text-sm mt-0.5">
                    {plage(panneau.date_debut, panneau.date_fin, langue)}
                  </Text>
                </View>
              ) : null}
            </>
          ) : null}
        </View>
      </ScrollView>
    </Ecran>
  );
}
