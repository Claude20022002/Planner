// Rôle : absences de l'étudiant — taux de présence, par cours et par semaine, en diagrammes.
import { useCallback, useState } from 'react';
import { RefreshControl, ScrollView, Text, View, useWindowDimensions } from 'react-native';
import Svg, { Rect } from 'react-native-svg';
import { useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import ArrowLeft from 'lucide-react-native/icons/arrow-left';
import Ecran, { Message } from '../../board/Ecran';
import { chargerAbsences, lendemainIso, resumeAffichable } from '../../etudes/absences';
import { diagrammesDepuisResume } from '../../etudes/diagrammesAbsences';
import EtatsEcran from '../../etudes/EtatsEcran';
import { dateCourte } from '../../etudes/format';
import { remplir, textesEtudes } from '../../etudes/textes';
import { useEcranEtudes } from '../../etudes/useEcranEtudes';
import { useTheme } from '../../theme';
import Appui from '../../ui/Appui';
import Icone from '../../ui/Icone';

const CLE = 'etudes.absences';
const TEXTE_GRAND = 2;

function Piste({ part, couleurs }) {
  const [largeur, setLargeur] = useState(0);
  const plein = Math.min(largeur, largeur * Math.max(0, Math.min(1, part || 0)));
  return (
    <View
      className="h-3 w-full"
      onLayout={(e) => {
        const w = Math.round(e.nativeEvent.layout.width);
        setLargeur((ancien) => (ancien === w ? ancien : w));
      }}
    >
      {largeur > 0 ? (
        <Svg width={largeur} height={12} accessible={false} importantForAccessibility="no-hide-descendants">
          <Rect x={0} y={0} width={largeur} height={12} rx={6} fill={couleurs.lettre} fillOpacity={0.18} />
          {plein > 0 ? <Rect x={0} y={0} width={plein} height={12} rx={6} fill={couleurs.accent} /> : null}
        </Svg>
      ) : null}
    </View>
  );
}

function Ligne({ nom, chiffre, part, couleurs, empile }) {
  const barre = <Piste part={part} couleurs={couleurs} />;
  const nombre = <Text className="text-lettre font-gras text-lg shrink-0">{chiffre}</Text>;
  return (
    <View className="gap-1">
      <Text className="text-lettre font-texte text-base">{nom}</Text>
      {empile ? (
        <View className="gap-1">{barre}{nombre}</View>
      ) : (
        <View className="flex-row items-center gap-3">
          <View className="flex-1">{barre}</View>
          {nombre}
        </View>
      )}
    </View>
  );
}

function Cadre({ nom, children }) {
  return (
    <View
      accessible
      accessibilityRole="text"
      accessibilityLabel={nom}
      className="bg-cellule rounded-petit px-4 py-3 gap-3"
    >
      {children}
    </View>
  );
}

const nomMatiere = (c, tx) => c.nom || c.code || tx.seance;

const nomSemaine = (s, langue, tx) => (s.debut ? dateCourte(s.debut, langue) : tx.moisInconnu);

export default function EcranAbsences() {
  const router = useRouter();
  const { i18n, t } = useTranslation();
  const { couleurs } = useTheme();
  const { fontScale } = useWindowDimensions();
  const margeBas = useSafeAreaInsets().bottom;
  const tx = textesEtudes(i18n.language).absences;
  const langue = i18n.language;
  const empile = (fontScale || 1) >= TEXTE_GRAND;
  const { donnees, etat, recharger } = useEcranEtudes({ cle: CLE, charger: chargerAbsences, versCache: resumeAffichable });
  const surTirer = useCallback(() => recharger({ silencieux: true }), [recharger]);
  const figures = donnees ? diagrammesDepuisResume(donnees) : null;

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

  const vide = Boolean(donnees && donnees.totalAbsences === 0 && !etat.chargement && !etat.erreur);
  const nomCours = figures
    ? [tx.parCours, ...figures.matieres.map((c) => `${nomMatiere(c, tx)} ${c.nombre}`)].join(', ')
    : '';
  const nomSemaines = figures
    ? [tx.parSemaine, ...figures.semaines.map((s) => `${nomSemaine(s, langue, tx)} ${s.nombre}`)].join(', ')
    : '';

  return (
    <Ecran titre={tx.titre} droite={retour} espaces={false}>
      <ScrollView
        className="flex-1 bg-fond"
        contentContainerStyle={{ paddingBottom: margeBas + 24, paddingHorizontal: 16, paddingTop: 16, gap: 12 }}
        refreshControl={(
          <RefreshControl refreshing={etat.rafraichit} onRefresh={surTirer} tintColor={couleurs.lettre} colors={[couleurs.cadre]} />
        )}
      >
        <EtatsEcran etat={etat} donnees={donnees} tx={tx} langue={langue} onReessayer={() => recharger()} />
        {donnees && figures && !etat.erreur ? (
          <>
            {donnees.depuis ? (
              <Text className="text-lettre-attenuee font-texte text-sm">
                {remplir(tx.depuis, { date: dateCourte(lendemainIso(donnees.depuis), langue) })}
              </Text>
            ) : null}

            {figures.chiffre != null ? (
              <Cadre nom={`${tx.tauxPresence}, ${figures.chiffre} %`}>
                <View className={empile ? 'gap-1' : 'flex-row flex-wrap items-center justify-between gap-2'}>
                  <Text className="text-lettre-attenuee font-texte text-sm">{tx.tauxPresence}</Text>
                  <Text className="text-lettre font-gras text-2xl shrink-0">{figures.chiffre} %</Text>
                </View>
                <Piste part={figures.part} couleurs={couleurs} />
              </Cadre>
            ) : null}

            {vide ? <Message>{tx.vide}</Message> : null}

            {figures.matieres.length ? (
              <Cadre nom={nomCours}>
                <Text className="text-lettre font-demi text-base">{tx.parCours}</Text>
                {figures.matieres.map((c, i) => (
                  <Ligne
                    key={`${c.code}-${c.nom}-${i}`}
                    nom={nomMatiere(c, tx)}
                    chiffre={c.nombre}
                    part={c.part}
                    couleurs={couleurs}
                    empile={empile}
                  />
                ))}
              </Cadre>
            ) : null}

            {figures.semaines.length ? (
              <Cadre nom={nomSemaines}>
                <Text className="text-lettre font-demi text-base">{tx.parSemaine}</Text>
                {figures.semaines.map((s, i) => (
                  <Ligne
                    key={`${s.debut || 'inconnu'}-${i}`}
                    nom={nomSemaine(s, langue, tx)}
                    chiffre={s.nombre}
                    part={s.part}
                    couleurs={couleurs}
                    empile={empile}
                  />
                ))}
              </Cadre>
            ) : null}
          </>
        ) : null}
      </ScrollView>
    </Ecran>
  );
}
