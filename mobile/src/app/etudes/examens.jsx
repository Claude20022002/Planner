// Rôle : examens publiés de l'étudiant — à venir d'abord, avec sa convocation (salle, place, heure).
import { useCallback } from 'react';
import { RefreshControl, ScrollView, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import ArrowLeft from 'lucide-react-native/icons/arrow-left';
import Ecran, { Message } from '../../board/Ecran';
import EtatsEcran from '../../etudes/EtatsEcran';
import { chargerExamens, lignesConvocation, passesAffiches, resumeExamensAffichables, trierExamens } from '../../etudes/examens';
import { dateLongue } from '../../etudes/format';
import { useEcranEtudes } from '../../etudes/useEcranEtudes';
import { remplir, textesEtudes } from '../../etudes/textes';
import { deA, heure } from '../../quand';
import { useTheme } from '../../theme';
import Appui from '../../ui/Appui';
import Icone from '../../ui/Icone';
import { couleursRoue } from '../../ui/rafraichir';

const CLE = 'etudes.examens';

function CarteExamen({ examen, tx, langue }) {
  const heures = deA(examen.heure_debut, examen.heure_fin, langue);
  const convocation = lignesConvocation(examen);
  const salles = (examen.salles || []).join(', ');
  return (
    <View className="bg-cellule rounded-petit px-4 py-3 gap-1">
      <Text className="text-lettre font-demi text-base">{examen.titre || examen.cours?.nom}</Text>
      {examen.cours?.code || examen.cours?.nom ? (
        <Text className="text-lettre-attenuee font-texte text-sm">
          {[examen.cours?.code, examen.cours?.nom].filter(Boolean).join(', ')}
        </Text>
      ) : null}
      <Text className="text-lettre font-texte text-sm mt-1">
        {[dateLongue(examen.date, langue), heures].filter(Boolean).join(', ')}
      </Text>
      {convocation ? (
        <View className="mt-1 gap-0.5">
          {convocation.salle ? <Text className="text-lettre font-texte text-sm">{remplir(tx.salle, { salle: convocation.salle })}</Text> : null}
          {convocation.place != null ? <Text className="text-lettre font-texte text-sm">{remplir(tx.place, { place: convocation.place })}</Text> : null}
          {convocation.heure ? <Text className="text-lettre font-demi text-sm">{remplir(tx.heureConvocation, { heure: heure(convocation.heure, langue) })}</Text> : null}
        </View>
      ) : salles ? (
        <Text className="text-lettre-attenuee font-texte text-sm">
          {remplir(examen.salles.length > 1 ? tx.salles : tx.salle, { salle: salles })}
        </Text>
      ) : null}
    </View>
  );
}

function Liste({ titre, examens, tx, langue }) {
  if (!examens?.length) return null;
  return (
    <View className="gap-2">
      <Text className="text-lettre font-demi text-base">{titre}</Text>
      {examens.map((examen) => (
        <CarteExamen key={examen.id} examen={examen} tx={tx} langue={langue} />
      ))}
    </View>
  );
}

export default function EcranExamens() {
  const router = useRouter();
  const { i18n, t } = useTranslation();
  const { couleurs } = useTheme();
  const margeBas = useSafeAreaInsets().bottom;
  const tx = textesEtudes(i18n.language).examens;
  const { donnees, etat, recharger } = useEcranEtudes({ cle: CLE, charger: chargerExamens, versCache: resumeExamensAffichables });
  const surTirer = useCallback(() => recharger({ silencieux: true }), [recharger]);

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

  const classes = donnees ? trierExamens(donnees.tous || []) : null;
  const vide = Boolean(donnees && !donnees.tous?.length && !etat.chargement && !etat.erreur);

  return (
    <Ecran titre={tx.titre} droite={retour} espaces={false}>
      <ScrollView
        className="flex-1 bg-fond"
        contentContainerStyle={{ paddingBottom: margeBas + 24, paddingHorizontal: 16, paddingTop: 16, gap: 12 }}
        refreshControl={(
          <RefreshControl refreshing={etat.rafraichit} onRefresh={surTirer} {...couleursRoue(couleurs)} />
        )}
      >
        <EtatsEcran etat={etat} donnees={donnees} tx={tx} langue={i18n.language} onReessayer={() => recharger()} />
        {donnees && !etat.erreur ? (
          <>
            {vide ? <Message>{tx.vide}</Message> : null}
            <Liste titre={tx.aVenir} examens={classes.aVenir} tx={tx} langue={i18n.language} />
            <Liste titre={tx.passes} examens={passesAffiches(classes.passes)} tx={tx} langue={i18n.language} />
          </>
        ) : null}
      </ScrollView>
    </Ecran>
  );
}
