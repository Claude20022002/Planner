// Rôle : « Mes classes », liste de l'enseignant (MOB-16, lot 1a) : un couple cours et groupe par ligne, sur le réseau seulement (aucune copie sur le téléphone).
import { Fragment } from 'react';
import { I18nManager, RefreshControl, ScrollView, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import ArrowLeft from 'lucide-react-native/icons/arrow-left';
import ChevronRight from 'lucide-react-native/icons/chevron-right';
import { textesCours } from '../../cours/textes';
import { textesClasses } from '../../enseignant/classes/textes';
import { useMesClasses } from '../../enseignant/classes/useClasses';
import { lineColor, useTheme } from '../../theme';
import Appui from '../../ui/Appui';
import BoutonEntete from '../../ui/BoutonEntete';
import EtatLecture from '../../ui/EtatLecture';
import Icone from '../../ui/Icone';
import { couleursRoue } from '../../ui/rafraichir';

/** Une classe : la pastille de son cours, le nom du cours, son groupe dessous */
function CarteClasse({ classe, tx, onPress }) {
  const { couleurs } = useTheme();
  const groupe = classe.nom_groupe ? tx.groupe(classe.nom_groupe) : '';
  return (
    <Appui
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={[classe.nom_cours, groupe].filter(Boolean).join(', ')}
      className="min-h-16 flex-row items-center gap-3 rounded-petit px-4 py-3"
    >
      <View className="h-3 w-3 rounded-pilule" style={{ backgroundColor: lineColor(classe.code_cours) }} />
      <View className="flex-1">
        <Text className="font-demi text-base text-lettre" numberOfLines={2}>{classe.nom_cours}</Text>
        {groupe ? <Text className="mt-1 font-texte text-sm text-lettre-attenuee">{groupe}</Text> : null}
      </View>
      <View style={I18nManager.isRTL ? { transform: [{ scaleX: -1 }] } : undefined}>
        <Icone de={ChevronRight} taille={20} couleur={couleurs.lettreAttenuee} />
      </View>
    </Appui>
  );
}

export default function MesClasses() {
  const router = useRouter();
  const { t, i18n } = useTranslation();
  const { couleurs } = useTheme();
  const tx = textesClasses(i18n.language);
  const txCours = textesCours(i18n.language);
  const marges = useSafeAreaInsets();
  const { classes, etat, recharger, tirer } = useMesClasses();
  const vide = !etat.chargement && !etat.erreur && classes.length === 0;

  // La liste transmet les noms déjà connus : l'en-tête de la classe les montre avant la réponse du serveur
  const ouvrir = (c) => router.push({
    pathname: '/classe-enseignant/[classe]',
    params: { classe: `${c.id_cours}-${c.id_groupe}`, nom: c.nom_cours ?? '', ligne: c.code_cours ?? '', groupe: c.nom_groupe ?? '' },
  });
  const retour = <BoutonEntete icone={ArrowLeft} libelle={t('app.commun.retour')} onPress={() => (router.canGoBack() ? router.back() : router.replace('/'))} />;
  const erreurListe = etat.erreur === 'horsLigne' ? tx.horsLigne : tx.echec;

  return (
    <View className="flex-1 bg-fond" style={{ paddingTop: marges.top + 8 }}>
      <View className="self-start ps-1">{retour}</View>
      <ScrollView
        contentContainerStyle={{ paddingBottom: marges.bottom + 24 }}
        refreshControl={<RefreshControl refreshing={etat.rafraichit} onRefresh={tirer} {...couleursRoue(couleurs)} />}
      >
        <Text className="px-4 pb-3 font-gras text-3xl text-lettre" accessibilityRole="header">{tx.titre}</Text>
        {etat.chargement && !classes.length ? <EtatLecture etat="chargement" libelleChargement={tx.chargement} /> : null}
        {etat.erreur && !classes.length ? (
          <EtatLecture etat={etat.erreur === 'horsLigne' ? 'horsLigne' : 'echec'} phrase={erreurListe} libelleReessayer={tx.reessayer} onReessayer={recharger} />
        ) : null}
        {vide ? (
          <View className="gap-2 px-4">
            <Text className="font-texte text-base leading-6 text-lettre">{tx.vide}</Text>
            <Appui onPress={recharger} accessibilityRole="button" accessibilityLabel={txCours.actualiser} exterieur="self-start" className="min-h-12 justify-center rounded-petit">
              <Text className="font-demi text-base text-accent">{txCours.actualiser}</Text>
            </Appui>
          </View>
        ) : null}
        {classes.length ? (
          <View className="mx-4 rounded-carte bg-cellule">
            {classes.map((c, index) => (
              <Fragment key={`${c.id_cours}-${c.id_groupe}`}>
                {index > 0 ? <View className="mx-4 border-t border-filet" /> : null}
                <CarteClasse classe={c} tx={tx} onPress={() => ouvrir(c)} />
              </Fragment>
            ))}
          </View>
        ) : null}
      </ScrollView>
    </View>
  );
}
