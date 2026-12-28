// Rôle : offres de stage. Recherche en tête, un bouton Filtres, puis les cartes. Le niveau part au serveur ; le reste se filtre sur le téléphone.
import { useEffect, useMemo, useState } from 'react';
import { RefreshControl, ScrollView, Text, TextInput, View } from 'react-native';
import { useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import ArrowLeft from 'lucide-react-native/icons/arrow-left';
import Search from 'lucide-react-native/icons/search';
import SlidersHorizontal from 'lucide-react-native/icons/sliders-horizontal';
import X from 'lucide-react-native/icons/x';
import { toLocalISODate } from '../../../../../shared/session.js';
import Ecran from '../../../board/Ecran';
import { ErreurApi, planner } from '../../../api/client';
import { ecrireCache, lireCache } from '../../../cache';
import CarteOffre from '../../../stage/CarteOffre';
import {
  cheminOffres,
  cleCacheOffres,
  filtrerSurLeTelephone,
  nombreFiltresActifs,
  offresDepuisCache,
  valeursDistinctes,
} from '../../../stage/offres';
import { effacerOffresGardees, ouvrirPostulation } from '../../../stage/postuler';
import PanneauFiltres from '../../../stage/PanneauFiltres';
import { useTheme } from '../../../theme';
import Appui from '../../../ui/Appui';
import BoutonEntete from '../../../ui/BoutonEntete';
import Icone from '../../../ui/Icone';
import EtatLecture from '../../../ui/EtatLecture';
import { couleursRoue } from '../../../ui/rafraichir';
import { heure } from '../../../quand';
import { revenirVersApplications } from '../../../navigation/applications';
import { SAISIE } from '../../../ui/saisie';

export default function OffresDeStage() {
  const { t, i18n } = useTranslation();
  const router = useRouter();
  const { couleurs } = useTheme();
  const margeBas = useSafeAreaInsets().bottom;
  const [offres, setOffres] = useState(null);
  const [catalogue, setCatalogue] = useState(null);
  const [erreur, setErreur] = useState(false);
  const [rafraichit, setRafraichit] = useState(false);
  const [horsLigne, setHorsLigne] = useState(null);
  const [recherche, setRecherche] = useState('');
  const [niveau, setNiveau] = useState(null);
  const [ville, setVille] = useState(null);
  const [periode, setPeriode] = useState('toutes');
  const [tri, setTri] = useState('recente');
  const [panneau, setPanneau] = useState(false);
  const [essai, setEssai] = useState(0);
  const quand = toLocalISODate();

  useEffect(() => {
    effacerOffresGardees();
  }, []);

  useEffect(() => {
    let actif = true;
    const chemin = cheminOffres({ niveau });
    const cle = cleCacheOffres({ niveau });
    (async () => {
      try {
        const recues = (await planner(chemin))?.data ?? [];
        if (!actif) return;
        const liste = Array.isArray(recues) ? recues : [];
        setOffres(liste);
        setErreur(false);
        setHorsLigne(null);
        if (!niveau) setCatalogue(liste);
        ecrireCache(cle, liste);
      } catch (erreurRecue) {
        if (!actif) return;
        const reseau = erreurRecue instanceof ErreurApi && erreurRecue.code === 'RESEAU';
        if (reseau) {
          const stockFiltre = await lireCache(cle);
          const stockComplet = niveau ? await lireCache(cleCacheOffres()) : null;
          if (!actif) return;
          const reprise = offresDepuisCache(stockFiltre, stockComplet, { niveau });
          if (reprise) {
            setOffres(reprise.offres);
            setErreur(false);
            setHorsLigne(reprise.le);
            if (!niveau) setCatalogue(reprise.offres);
            return;
          }
        }
        setHorsLigne(null);
        setErreur(true);
      } finally {
        if (actif) setRafraichit(false);
      }
    })();
    return () => {
      actif = false;
    };
  }, [niveau, essai]);

  const sourcePuces = useMemo(() => catalogue ?? offres ?? [], [catalogue, offres]);
  const niveaux = useMemo(() => valeursDistinctes(sourcePuces, 'niveau'), [sourcePuces]);
  const villes = useMemo(() => valeursDistinctes(sourcePuces, 'ville'), [sourcePuces]);
  const visibles = useMemo(
    () => filtrerSurLeTelephone(offres ?? [], { recherche, ville, periode, tri, quand }),
    [offres, recherche, ville, periode, tri, quand],
  );
  const actifs = nombreFiltresActifs({ ville, niveau, periode });
  const libelleFiltres = actifs ? t('app.stages.filtresActifs', { count: actifs }) : t('app.stages.filtres');
  const effacer = () => {
    setVille(null);
    setNiveau(null);
    setPeriode('toutes');
    setTri('recente');
  };
  const retour = (
    <BoutonEntete icone={ArrowLeft} libelle={t('app.commun.retour')} onPress={() => revenirVersApplications(router)} />
  );

  return (
    <Ecran titre={t('app.stages.titre')} retour={retour} espaces={false}>
      <ScrollView
        contentContainerStyle={{ paddingBottom: margeBas + 24 }}
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="on-drag"
        refreshControl={<RefreshControl refreshing={rafraichit} onRefresh={() => { setRafraichit(true); setEssai((n) => n + 1); }} {...couleursRoue(couleurs)} />}
      >
        <View className="mx-4 mt-3 min-h-12 flex-row items-center gap-2 rounded-commande bg-cellule px-3">
          <Icone de={Search} taille={20} couleur={couleurs.lettreAttenuee} />
          <TextInput
            value={recherche}
            onChangeText={setRecherche}
            placeholder={t('app.stages.rechercher')}
            placeholderTextColor={couleurs.lettreAttenuee}
            className="min-h-12 flex-1 font-texte text-lettre"
            style={SAISIE}
            returnKeyType="search"
            autoCorrect={false}
            accessibilityLabel={t('app.stages.rechercher')}
          />
          {recherche ? (
            <Appui onPress={() => setRecherche('')} accessibilityRole="button" accessibilityLabel={t('app.bibliotheque.effacer')} className="h-12 w-12 items-center justify-center">
              <Icone de={X} taille={18} couleur={couleurs.lettreAttenuee} />
            </Appui>
          ) : null}
        </View>

        <Appui
          onPress={() => setPanneau(true)}
          accessibilityRole="button"
          accessibilityLabel={libelleFiltres}
          exterieur="mx-4 mb-3 mt-3 self-start"
          className="min-h-12 flex-row items-center gap-2 rounded-pilule border border-filet px-4"
        >
          <Icone de={SlidersHorizontal} taille={18} couleur={couleurs.lettre} />
          <Text className="font-demi text-base text-lettre">{libelleFiltres}</Text>
        </Appui>

        {horsLigne ? (
          <EtatLecture
            etat="horsLigne"
            phrase={t(typeof horsLigne === 'string' ? 'app.stages.horsLigne' : 'app.stages.horsLigneSansHeure', { heure: typeof horsLigne === 'string' ? heure(horsLigne, i18n.language) : '' })}
            heure={typeof horsLigne === 'string' ? horsLigne : undefined}
            libelleReessayer={t('app.tableau.reessayer')}
            onReessayer={() => setEssai((n) => n + 1)}
          />
        ) : null}
        {!offres && !erreur ? <EtatLecture etat="chargement" libelleChargement={t('app.commun.chargement')} /> : null}
        {erreur ? <EtatLecture etat="echec" phrase={t('app.stages.erreur')} libelleReessayer={t('app.tableau.reessayer')} onReessayer={() => setEssai((n) => n + 1)} /> : null}
        {offres && visibles.length === 0 ? (
          (catalogue ?? offres).length === 0
            ? <EtatLecture etat="vide" phrase={t('app.stages.aucune')} />
            : <EtatLecture etat="filtre" phrase={t('app.stages.aucunFiltre')} libelleEffacer={t('app.stages.effacerFiltres')} onEffacer={effacer} />
        ) : null}

        {visibles.map((offre) => (
          <CarteOffre
            key={offre.id}
            offre={offre}
            quand={quand}
            onOuvrir={() => router.push({ pathname: '/stage/offres/[id]', params: { id: offre.id } })}
            onPostuler={() => ouvrirPostulation(offre)}
          />
        ))}
      </ScrollView>
      <PanneauFiltres
        visible={panneau}
        fermer={() => setPanneau(false)}
        villes={villes}
        niveaux={niveaux}
        ville={ville}
        niveau={niveau}
        periode={periode}
        tri={tri}
        onVille={setVille}
        onNiveau={setNiveau}
        onPeriode={setPeriode}
        onTri={setTri}
        onEffacer={effacer}
        nombre={visibles.length}
      />
    </Ecran>
  );
}
