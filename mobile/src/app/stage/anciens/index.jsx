// Rôle : l'annuaire des anciens. Sa fiche en tête. Recherche, puis filière, promotion et secteur.
import { useCallback, useEffect, useState } from 'react';
import { ActivityIndicator, Linking, ScrollView, Text, View } from 'react-native';
import { useFocusEffect, useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import ArrowLeft from 'lucide-react-native/icons/arrow-left';
import SlidersHorizontal from 'lucide-react-native/icons/sliders-horizontal';
import Users from 'lucide-react-native/icons/users';
import Ecran from '../../../board/Ecran';
import { chargerAnciens, chargerFilieres, chargerMaFiche, retirerMaFiche } from '../../../api/donnees';
import ChampTexte from '../../../formulaire/ChampTexte';
import FiltresAnciens from '../../../stage/FiltresAnciens';
import { cleEchecAncien, lienOuvrable } from '../../../stage/ancien';
import { useTheme } from '../../../theme';
import Appui from '../../../ui/Appui';
import BoutonEntete from '../../../ui/BoutonEntete';
import confirmer from '../../../ui/confirmer';
import EnvoiReussi from '../../../ui/EnvoiReussi';
import Icone from '../../../ui/Icone';
import EtatLecture from '../../../ui/EtatLecture';
import { useMessageLaisse } from '../../../ui/messageLaisse';

const VIDES = { recherche: '', filiere: '', promotion: '', secteur: '' };

function Carte({ fiche }) {
  const { t } = useTranslation();
  const { couleurs } = useTheme();
  const lien = lienOuvrable(fiche.lien_externe);
  const lignes = [fiche.promotion, fiche.filiere, fiche.situation ? t(`app.anciens.situations.${fiche.situation}`, { defaultValue: fiche.situation }) : '', fiche.entreprise, fiche.ville, fiche.secteur].filter(Boolean);
  return (
    <View className="mx-4 mb-3 gap-1 rounded-petit bg-cellule p-4">
      <View className="flex-row items-start gap-3">
        <Icone de={Users} taille={20} couleur={couleurs.accent} />
        <View className="flex-1 gap-1">
          <Text className="font-demi text-base leading-6 text-lettre">{fiche.nom}</Text>
          {lignes.map((ligne, index) => <Text key={`${index}-${ligne}`} className="font-texte text-sm text-lettre-attenuee">{String(ligne)}</Text>)}
          {fiche.presentation ? <Text className="font-texte text-sm leading-5 text-lettre">{fiche.presentation}</Text> : null}
        </View>
      </View>
      {lien ? (
        <Appui onPress={() => Linking.openURL(lien)} accessibilityRole="link" className="min-h-12 justify-center">
          <Text className="font-demi text-sm text-accent" numberOfLines={1}>{lien}</Text>
        </Appui>
      ) : null}
    </View>
  );
}

export default function Anciens() {
  const { t } = useTranslation();
  const router = useRouter();
  const { couleurs } = useTheme();
  const margeBas = useSafeAreaInsets().bottom;
  const message = useMessageLaisse('anciens');
  const [filtres, setFiltres] = useState(VIDES);
  const [recherche, setRecherche] = useState('');
  const [feuille, setFeuille] = useState(false);
  const [fiches, setFiches] = useState(undefined);
  const [suite, setSuite] = useState(false);
  const [page, setPage] = useState(1);
  const [moi, setMoi] = useState(undefined);
  const [cle, setCle] = useState(null);
  const [retrait, setRetrait] = useState(false);
  const [filieres, setFilieres] = useState([]);

  useEffect(() => {
    chargerFilieres().then(setFilieres).catch(() => setFilieres([]));
  }, []);

  const lire = useCallback(async (pageDemandee, actifs, remplacer) => {
    setCle(null);
    try {
      const lot = await chargerAnciens({ ...actifs, page: pageDemandee });
      setFiches((deja) => (remplacer ? lot.fiches : [...(deja ?? []), ...lot.fiches]));
      setSuite(lot.suite);
      setPage(pageDemandee);
    } catch (erreur) {
      if (remplacer) setFiches([]);
      setCle(cleEchecAncien(erreur));
    }
  }, []);

  useFocusEffect(useCallback(() => {
    chargerMaFiche().then(setMoi).catch(() => setMoi(null));
    lire(1, filtres, true);
  }, [lire, filtres]));

  const chercher = () => setFiltres((f) => ({ ...f, recherche: recherche.trim() }));

  const retirer = () => {
    confirmer({
      titre: t('app.anciens.confirmerRetrait'),
      message: t('app.anciens.confirmerRetraitMessage'),
      annuler: t('app.commun.annuler'),
      action: t('app.anciens.retirer'),
      surAction: async () => {
        setRetrait(true);
        try {
          await retirerMaFiche();
          setMoi(await chargerMaFiche());
        } catch (erreur) {
          setCle(cleEchecAncien(erreur));
        } finally {
          setRetrait(false);
        }
      },
    });
  };

  const visible = moi?.fiche && !moi.retire;
  const filiere = filieres.find((f) => String(f.id) === String(filtres.filiere));
  const choisis = [filtres.promotion, filiere ? filiere.nom || filiere.code : '', filtres.secteur].filter(Boolean).join(', ');

  return (
    <Ecran titre={t('app.anciens.titre')} espaces={false} retour={<BoutonEntete icone={ArrowLeft} libelle={t('app.commun.retour')} onPress={() => router.back()} />}>
      <ScrollView contentContainerStyle={{ paddingBottom: margeBas + 24 }} keyboardShouldPersistTaps="handled">
        <View className="gap-3 px-4 pt-4">
          <EnvoiReussi>{message}</EnvoiReussi>
          {visible ? (
            <View className="gap-1">
              <Text className="font-demi text-base text-lettre" accessibilityRole="header">{t('app.anciens.maFiche')}</Text>
            </View>
          ) : (
            <Appui onPress={() => router.push('/stage/anciens/saisie')} accessibilityRole="button" className="min-h-12 items-center justify-center rounded-petit bg-accent px-4">
              <Text className="font-demi text-base text-sur-accent">{t('app.anciens.paraitre')}</Text>
            </Appui>
          )}
          <ChampTexte libelle={t('app.anciens.recherche')} value={recherche} onChangeText={setRecherche} onSubmitEditing={chercher} returnKeyType="search" autoCorrect={false} maxLength={100} />
          <Appui onPress={() => setFeuille(true)} accessibilityRole="button" accessibilityLabel={choisis ? `${t('app.anciens.filtresActifs')}, ${choisis}` : t('app.anciens.filtres')} className="min-h-12 flex-row items-center gap-2 rounded-pilule border border-filet px-4">
            <Icone de={SlidersHorizontal} taille={20} />
            <Text className="font-demi text-base text-lettre">{t('app.anciens.filtres')}</Text>
            <Text className="flex-1 font-texte text-sm text-lettre-attenuee" numberOfLines={1}>{choisis}</Text>
          </Appui>
        </View>
        {visible ? (
          <View>
            <Carte fiche={moi.fiche} />
            <View className="flex-row px-4">
              <Appui exterieur="flex-1" onPress={() => router.push('/stage/anciens/saisie')} accessibilityRole="button" className="min-h-12 items-center justify-center">
                <Text className="font-demi text-base text-accent">{t('app.anciens.modifier')}</Text>
              </Appui>
              <Appui exterieur="flex-1" onPress={retirer} disabled={retrait} accessibilityRole="button" accessibilityLabel={t('app.anciens.retirer')} accessibilityState={{ busy: retrait, disabled: retrait }} className="min-h-12 items-center justify-center">
                {retrait ? <ActivityIndicator color={couleurs.annule} /> : <Text className="font-demi text-base text-annule">{t('app.anciens.retirer')}</Text>}
              </Appui>
            </View>
          </View>
        ) : null}
        {fiches === undefined ? <EtatLecture etat="chargement" libelleChargement={t('app.commun.chargement')} /> : null}
        {cle === 'erreur' ? <EtatLecture etat="echec" phrase={t('app.anciens.erreur')} libelleReessayer={t('app.tableau.reessayer')} onReessayer={() => lire(1, filtres, true)} /> : null}
        {cle === 'horsLigne' ? <EtatLecture etat="horsLigne" phrase={t('app.anciens.horsLigne')} libelleReessayer={t('app.tableau.reessayer')} onReessayer={() => lire(1, filtres, true)} /> : null}
        {fiches && !fiches.length && !cle ? (
          filtres.recherche || filtres.filiere || filtres.promotion || filtres.secteur
            ? <EtatLecture etat="filtre" phrase={t('app.anciens.aucunResultat')} libelleEffacer={t('app.anciens.effacerFiltres')} onEffacer={() => { setRecherche(''); setFiltres(VIDES); }} />
            : <EtatLecture etat="vide" phrase={t('app.anciens.vide')} />
        ) : null}
        {(fiches ?? []).map((fiche, index) => <Carte key={`${fiche.nom}-${fiche.promotion}-${index}`} fiche={fiche} />)}
        {suite ? (
          <Appui onPress={() => lire(page + 1, filtres, false)} accessibilityRole="button" className="min-h-12 items-center justify-center">
            <Text className="font-demi text-sm text-accent">{t('app.anciens.plus')}</Text>
          </Appui>
        ) : null}
      </ScrollView>
      {feuille ? <FiltresAnciens filtres={filtres} filieres={filieres} fermer={() => setFeuille(false)} appliquer={(choix) => { setFiltres((f) => ({ ...f, ...choix })); setFeuille(false); }} /> : null}
    </Ecran>
  );
}
