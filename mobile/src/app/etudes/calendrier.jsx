// Rôle : calendrier de l'année en frise. Un événement ouvre son écran, un semestre ouvre un panneau, aujourd'hui n'ouvre rien. Pas d'affiche.
import { useCallback, useState } from 'react';
import { RefreshControl, ScrollView, Text, View, useWindowDimensions } from 'react-native';
import Svg, { Circle, Line, Rect } from 'react-native-svg';
import { useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import ArrowLeft from 'lucide-react-native/icons/arrow-left';
import Ecran, { Message } from '../../board/Ecran';
import { chargerCalendrierAnnee } from '../../etudes/calendrierAnnee';
import EtatsEcran from '../../etudes/EtatsEcran';
import { dessinerFrise, elementsFrise, ouverture } from '../../etudes/friseAnnee';
import { dateCourte } from '../../etudes/format';
import { textesEtudes } from '../../etudes/textes';
import { useEcranEtudes } from '../../etudes/useEcranEtudes';
import { useTheme } from '../../theme';
import Appui from '../../ui/Appui';
import Icone from '../../ui/Icone';

const CLE = 'etudes.calendrier';
const TEXTE_SOUS_LE_DESSIN = 2;
const CIBLE = 44;

/** Le calendrier est gardé tel quel : il ne contient ni séance ni nom de personne */
const garderTout = (cal) => cal;

const plage = (debut, fin, langue) => {
  if (!debut) return '';
  if (!fin || fin === debut) return dateCourte(debut, langue);
  return `${dateCourte(debut, langue)} – ${dateCourte(fin, langue)}`;
};

const nommer = (el, langue, tx) => {
  if (el.genre === 'repere') return tx.aujourdhui;
  const quand = plage(el.date_debut, el.date_fin, langue);
  return el.titre ? `${el.titre}, ${quand}` : quand;
};

const teinte = (el, couleurs) => (el.genre === 'semestre' || el.type === 'examen' ? couleurs.accent : couleurs.lettre);

const opacite = (el) => {
  if (el.genre === 'semestre') return 0.16;
  if (el.type === 'examen') return 0.28;
  return 0.14;
};

function Dessin({ dessin, couleurs }) {
  if (!dessin.largeur) return null;
  return (
    <Svg
      width={dessin.largeur}
      height={dessin.hauteur}
      accessible={false}
      importantForAccessibility="no-hide-descendants"
      pointerEvents="none"
    >
      {dessin.places.map((el) => (
        el.genre === 'jalon' ? (
          <Circle key={el.cle} cx={el.x} cy={el.y + el.h / 2} r={5} fill={teinte(el, couleurs)} />
        ) : el.w > 0 ? (
          <Rect
            key={el.cle}
            x={el.x}
            y={el.y}
            width={el.w}
            height={el.h}
            rx={6}
            fill={teinte(el, couleurs)}
            fillOpacity={opacite(el)}
          />
        ) : null
      ))}
      {dessin.xRepere != null ? (
        <Line
          x1={dessin.xRepere}
          x2={dessin.xRepere}
          y1={0}
          y2={dessin.hauteur}
          stroke={couleurs.accent}
          strokeWidth={2}
        />
      ) : null}
    </Svg>
  );
}

function ElementFrise({ el, langue, tx, sousLeDessin, ouvert, onOuvrir }) {
  const nom = nommer(el, langue, tx);
  if (el.genre === 'repere') {
    return (
      <View accessible accessibilityRole="text" accessibilityLabel={nom} className="min-h-11 justify-center">
        <Text className="text-lettre font-demi text-base" numberOfLines={1}>{tx.aujourdhui}</Text>
      </View>
    );
  }
  const action = ouverture(el);
  return (
    <Appui
      onPress={() => onOuvrir(el)}
      accessibilityRole="button"
      accessibilityLabel={nom}
      accessibilityState={action.genre === 'panneau' ? { expanded: ouvert } : undefined}
      className={sousLeDessin ? 'bg-cellule rounded-petit px-4 py-3 min-h-11' : 'min-h-11 min-w-11 justify-center'}
    >
      <Text className="text-lettre font-demi text-base" numberOfLines={sousLeDessin ? 3 : 1}>{el.titre}</Text>
      {sousLeDessin ? (
        <Text className="text-lettre-attenuee font-texte text-sm mt-0.5">{plage(el.date_debut, el.date_fin, langue)}</Text>
      ) : null}
    </Appui>
  );
}

function placeTactile(place) {
  if (place.genre === 'repere' || place.genre === 'jalon') {
    const largeur = place.genre === 'repere' ? 140 : 96;
    return {
      position: 'absolute',
      start: Math.max(place.x - 8, 0),
      top: place.y,
      width: largeur,
      minHeight: CIBLE,
    };
  }
  const largeur = Math.max(place.w, CIBLE);
  const decalage = place.w < CIBLE ? (CIBLE - place.w) / 2 : 0;
  return {
    position: 'absolute',
    start: Math.max(place.x - decalage, 0),
    top: place.y,
    width: largeur,
    minHeight: CIBLE,
    overflow: 'hidden',
  };
}

export default function EcranCalendrier() {
  const router = useRouter();
  const { i18n, t } = useTranslation();
  const { couleurs } = useTheme();
  const { fontScale } = useWindowDimensions();
  const margeBas = useSafeAreaInsets().bottom;
  const tx = textesEtudes(i18n.language).calendrier;
  const langue = i18n.language;
  const sousLeDessin = (fontScale || 1) >= TEXTE_SOUS_LE_DESSIN;
  const [panneauCle, setPanneauCle] = useState(null);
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
      <Icone de={ArrowLeft} couleur={couleurs.surCadre} />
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
  const dessin = dessinerFrise(donnees?.annee, elements, { libellesSurLeDessin: !sousLeDessin });
  const panneau = elements.find((e) => e.cle === panneauCle && e.genre === 'semestre') ?? null;
  const surLeDessin = sousLeDessin ? [] : dessin.places;

  return (
    <Ecran titre={tx.titre} droite={retour} espaces={false}>
      <ScrollView
        className="flex-1 bg-fond"
        contentContainerStyle={{ paddingBottom: margeBas + 24, paddingHorizontal: 16, paddingTop: 16, gap: 16 }}
        refreshControl={(
          <RefreshControl refreshing={etat.rafraichit} onRefresh={surTirer} tintColor={couleurs.lettre} colors={[couleurs.cadre]} />
        )}
      >
        <EtatsEcran etat={etat} donnees={donnees} tx={tx} langue={langue} onReessayer={() => recharger()} />
        {donnees && !etat.erreur ? (
          <>
            {donnees.annee?.libelle ? (
              <Text className="text-lettre-attenuee font-texte text-sm">{donnees.annee.libelle}</Text>
            ) : null}
            {vide ? <Message>{tx.vide}</Message> : null}
            {dessin.largeur > 0 ? (
              <ScrollView horizontal nestedScrollEnabled showsHorizontalScrollIndicator accessible={false}>
                <View style={{ width: dessin.largeur, height: dessin.hauteur }}>
                  <Dessin dessin={dessin} couleurs={couleurs} />
                  {surLeDessin.map((el) => (
                    <View key={el.cle} style={placeTactile(el)}>
                      <ElementFrise
                        el={el}
                        langue={langue}
                        tx={tx}
                        sousLeDessin={false}
                        ouvert={panneau?.cle === el.cle}
                        onOuvrir={ouvrir}
                      />
                    </View>
                  ))}
                </View>
              </ScrollView>
            ) : null}
            {panneau ? (
              <View
                accessible
                accessibilityRole="text"
                accessibilityLabel={nommer(panneau, langue, tx)}
                className="bg-cellule rounded-petit px-4 py-3"
              >
                <Text className="text-lettre font-demi text-base">{panneau.titre}</Text>
                <Text className="text-lettre-attenuee font-texte text-sm mt-0.5">
                  {plage(panneau.date_debut, panneau.date_fin, langue)}
                </Text>
              </View>
            ) : null}
            {sousLeDessin ? dessin.places.map((el) => (
              <ElementFrise
                key={el.cle}
                el={el}
                langue={langue}
                tx={tx}
                sousLeDessin
                ouvert={panneau?.cle === el.cle}
                onOuvrir={ouvrir}
              />
            )) : null}
          </>
        ) : null}
      </ScrollView>
    </Ecran>
  );
}
